import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export type NexusProfile = {
  id: string
  username: string
  display_name: string
  email: string
  grade: string
  preferred_language: 'en' | 'mn'
  avatar_url: string | null
  created_at: string
  updated_at: string
}

type AuthContextValue = {
  user: User | null
  session: Session | null
  profile: NexusProfile | null
  loading: boolean
  configured: boolean
  signUp: (input: { email: string; password: string; username: string; displayName: string; grade: string; language: 'en' | 'mn' }) => Promise<{ error: string | null }>
  signIn: (email: string, password: string, remember?: boolean) => Promise<{ error: string | null }>
  signOut: () => Promise<{ error: string | null }>
  resetPassword: (email: string) => Promise<{ error: string | null }>
  updateProfile: (patch: Partial<Pick<NexusProfile, 'username' | 'display_name' | 'grade' | 'preferred_language' | 'avatar_url'>>) => Promise<{ error: string | null }>
  saveQuizResult: (input: { subject: string; topic: string; difficulty?: string; score: number; total: number; correct: number; wrong: number; answers: unknown[] }) => Promise<{ error: string | null }>
  syncProgress: (patch: Record<string, unknown>) => Promise<{ error: string | null }>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<NexusProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshProfile = async () => {
    if (!supabase) return
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) {
      setProfile(null)
      return
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', currentUser.id).maybeSingle()
    if (!error && data) setProfile(data as NexusProfile)
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !supabase) {
      setProfile(null)
      return
    }
    void refreshProfile()
  }, [user?.id])

  const signUp: AuthContextValue['signUp'] = async input => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          username: input.username,
          display_name: input.displayName,
          grade: input.grade,
          preferred_language: input.language,
        },
      },
    })
    if (error) return { error: error.message }
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username: input.username,
        display_name: input.displayName,
        email: input.email.toLowerCase(),
        grade: input.grade,
        preferred_language: input.language,
      })
    }
    return { error: null }
  }

  const signIn: AuthContextValue['signIn'] = async (email, password, remember = true) => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    if (!remember) {
      await supabase.auth.signOut()
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  const signOut: AuthContextValue['signOut'] = async () => {
    if (!supabase) return { error: null }
    const { error } = await supabase.auth.signOut()
    return { error: error?.message ?? null }
  }

  const resetPassword: AuthContextValue['resetPassword'] = async email => {
    if (!supabase) return { error: 'Supabase is not configured.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`,
    })
    return { error: error?.message ?? null }
  }

  const updateProfile: AuthContextValue['updateProfile'] = async patch => {
    if (!supabase || !user) return { error: 'You must be signed in.' }
    const { error } = await supabase.from('profiles').update(patch).eq('id', user.id)
    if (!error) await refreshProfile()
    return { error: error?.message ?? null }
  }

  const saveQuizResult: AuthContextValue['saveQuizResult'] = async input => {
    if (!supabase || !user) return { error: 'You must be signed in.' }
    const { error } = await supabase.from('quiz_results').insert({
      user_id: user.id,
      subject: input.subject,
      topic: input.topic,
      difficulty: input.difficulty ?? null,
      score: input.score,
      total_questions: input.total,
      correct_answers: input.correct,
      wrong_answers: input.wrong,
      answers: input.answers,
    })
    return { error: error?.message ?? null }
  }

  const syncProgress: AuthContextValue['syncProgress'] = async patch => {
    if (!supabase || !user) return { error: null }
    let progressPatch = patch
    const incomingSettings = patch.settings
    if (incomingSettings && typeof incomingSettings === 'object' && !Array.isArray(incomingSettings)) {
      const { data, error } = await supabase.from('learning_progress').select('settings').eq('user_id', user.id).maybeSingle()
      if (error) return { error: error.message }
      const existingSettings = data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)
        ? data.settings as Record<string, unknown>
        : {}
      progressPatch = {
        ...patch,
        settings: { ...existingSettings, ...incomingSettings },
      }
    }
    const { error } = await supabase.from('learning_progress').upsert({
      user_id: user.id,
      ...progressPatch,
      updated_at: new Date().toISOString(),
    })
    return { error: error?.message ?? null }
  }

  const value = useMemo<AuthContextValue>(() => ({
    user, session, profile, loading, configured: isSupabaseConfigured,
    signUp, signIn, signOut, resetPassword, updateProfile, saveQuizResult, syncProgress, refreshProfile,
  }), [user, session, profile, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

