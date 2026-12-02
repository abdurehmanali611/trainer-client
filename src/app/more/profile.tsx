import { Image } from 'expo-image';
import { BuildingIcon, CircleCheckIcon, ClockIcon, LogOutIcon, ScanFaceIcon, TrophyIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { Gradient } from '@/components/gradient';
import { Chip, COLORS } from '@/components/kit';
import { Badge, ErrorView, LoadingView, toneForMode } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { shortDate } from '@/lib/dates';
import type { ClientProfile } from '@/lib/types';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4">
      <Text variant="muted">{label}</Text>
      <Text className="flex-1 text-right">{value || '—'}</Text>
    </View>
  );
}

function Card({
  title,
  onOpen,
  openLabel,
  children,
}: {
  title: string;
  onOpen?: () => void;
  openLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <View className="border-border bg-card mt-4 gap-2 rounded-3xl border p-4">
      <Text className="text-base font-bold tracking-tight">{title}</Text>
      {children}
      {onOpen ? (
        <Button variant="ghost" size="sm" onPress={onOpen}>
          <Text className="text-xs">{openLabel ?? 'View all'}</Text>
        </Button>
      ) : null}
    </View>
  );
}

function GymPass({ gym }: { gym: NonNullable<ClientProfile['gym_access']> }) {
  const synced = gym.sync_status === 'synced';
  return (
    <View className="mt-4" accessibilityLabel="Gym access pass">
      <Gradient
        colors={['#0F3D2A', '#0B2A4A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, overflow: 'hidden', padding: 20 }}>
        <View
          style={{ position: 'absolute', right: -40, top: -50, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(163,230,53,0.14)' }}
        />
        <View
          style={{ position: 'absolute', left: -30, bottom: -60, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(56,189,248,0.12)' }}
        />
        <View className="flex-row items-center justify-between gap-3">
          <View className="min-w-0 flex-1 flex-row items-center gap-2">
            <Icon as={BuildingIcon} size={16} color={COLORS.lime} />
            <Text className="flex-1 text-[11px] font-bold uppercase tracking-widest text-white/70" numberOfLines={1}>
              Gym access pass
            </Text>
          </View>
          <Chip
            label={synced ? 'Synced' : 'Pending'}
            color={synced ? COLORS.green : COLORS.amber}
            icon={synced ? CircleCheckIcon : ClockIcon}
          />
        </View>
        <Text className="mt-4 text-xl font-black tracking-tight text-white" numberOfLines={2}>
          {gym.gym_name || '—'}
        </Text>
        <Text className="mt-4 text-[11px] font-bold uppercase tracking-widest text-white/60">Door machine ID</Text>
        <Text
          className="text-[44px] font-black leading-[52px] text-white"
          style={{ fontVariant: ['tabular-nums'], letterSpacing: 2 }}
          selectable>
          {gym.machine_id !== null ? String(gym.machine_id) : '— — —'}
        </Text>
        <View className="mt-3 flex-row items-start gap-2 rounded-xl bg-black/25 p-3">
          <Icon as={ScanFaceIcon} size={16} color={COLORS.lime} />
          <Text className="flex-1 text-xs leading-5 text-white/80">
            {gym.machine_id !== null
              ? 'Enrol your fingerprint or face on the door device under this number.'
              : 'Your number appears here once the gym allocates it.'}
          </Text>
        </View>
      </Gradient>
    </View>
  );
}

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const [profile, setProfile] = React.useState<ClientProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const me = await api<ClientProfile>('client/me/');
      setProfile(me);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleSignOut() {
    await signOut();
    router.replace('/auth/login');
  }

  if (loading) return <LoadingView label="Loading profile…" />;
  if (error) return <ErrorView error={error} onRetry={load} />;
  if (!profile) return <ErrorView error="Profile unavailable." onRetry={load} />;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-4 pb-12"
      contentContainerStyle={{ width: '100%', maxWidth: 720, alignSelf: 'center' }}>
      <View className="items-center gap-3 py-6">
        {profile.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} className="h-24 w-24 rounded-full" contentFit="cover" />
        ) : (
          <Gradient
            colors={['#16A34A', '#84CC16']}
            style={{ width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Text className="text-4xl font-black text-white">{profile.name.charAt(0).toUpperCase()}</Text>
          </Gradient>
        )}
        <Text variant="h3">{profile.name}</Text>
        <Badge label={profile.mode} tone={toneForMode[profile.mode] ?? 'default'} className="self-center" />
        <Text variant="muted">Trainer: {profile.trainer_name || '—'}</Text>
      </View>

      <View className="border-border bg-card gap-2 rounded-3xl border p-4">
        <Text className="text-base font-bold tracking-tight">Contact</Text>
        <Row label="Phone" value={profile.phone} />
        <Row label="Email" value={profile.email} />
        <Row label="Emergency contact" value={profile.emergency_contact} />
      </View>

      {profile.gym_access ? <GymPass gym={profile.gym_access} /> : null}

      <View className="border-border bg-card mt-4 gap-2 rounded-3xl border p-4">
        <Text className="text-base font-bold tracking-tight">Goals & health</Text>
        {profile.goals.length === 0 ? (
          <Text variant="muted">No goals set yet.</Text>
        ) : (
          profile.goals.map((goal, i) => (
            <Text key={i} variant="muted">
              • {goal}
            </Text>
          ))
        )}
        {profile.medical_history ? (
          <Text variant="muted">Medical history: {profile.medical_history}</Text>
        ) : null}
      </View>

      <View className="border-border bg-card mt-4 gap-2 rounded-3xl border p-4">
        <Text className="text-base font-bold tracking-tight">Body</Text>
        <Row label="Current weight" value={profile.current_weight !== null ? `${profile.current_weight} kg` : ''} />
        <Row label="Target weight" value={profile.target_weight !== null ? `${profile.target_weight} kg` : ''} />
        <Row label="Body fat" value={profile.body_fat !== null ? `${profile.body_fat}%` : ''} />
        <Row
          label="Last session"
          value={profile.last_session_date ? shortDate(profile.last_session_date) : ''}
        />
        <Row label="Member since" value={shortDate(profile.created_at)} />
      </View>

      {/* Feature 7: the client-detail contents, client-facing & read-only.
          Managing (adding) these lives on the existing detail screens. */}
      <Card
        title="Measurements"
        onOpen={() => router.push('/more/measurements')}
        openLabel="Open measurements">
        {profile.measurements.length === 0 ? (
          <Text variant="muted">No measurements yet.</Text>
        ) : (
          profile.measurements.map((m) => (
            <View key={m.id} className="flex-row justify-between gap-4">
              <Text variant="muted" className="text-xs">
                {shortDate(m.date)}
              </Text>
              <Text className="text-xs">
                {m.weight != null ? `${m.weight} kg` : '—'}
                {m.body_fat != null ? ` · ${m.body_fat}%` : ''}
                {m.chest != null ? ` · chest ${m.chest}` : ''}
                {m.waist != null ? ` · waist ${m.waist}` : ''}
                {m.arms != null ? ` · arms ${m.arms}` : ''}
                {m.thighs != null ? ` · thighs ${m.thighs}` : ''}
              </Text>
            </View>
          ))
        )}
      </Card>

      <Card
        title="Personal records"
        onOpen={() => router.push('/more/records')}
        openLabel="Open records">
        {profile.records.length === 0 ? (
          <Text variant="muted">No personal records yet.</Text>
        ) : (
          profile.records.map((r) => (
            <View key={r.id} className="flex-row justify-between gap-4">
              <Text variant="muted" className="text-xs">
                {shortDate(r.date)}
              </Text>
              <Text className="flex-1 text-right text-xs">
                {r.exercise} · {r.weight} kg × {r.reps}
              </Text>
            </View>
          ))
        )}
      </Card>

      <Card
        title="Progress photos"
        onOpen={() => router.push('/more/photos')}
        openLabel="Open photos">
        {profile.photos.length === 0 ? (
          <Text variant="muted">No progress photos yet.</Text>
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {profile.photos.map((p) => (
              <View key={p.id} className="items-center gap-1">
                <Image
                  source={{ uri: p.url }}
                  className="h-16 w-16 rounded-lg"
                  contentFit="cover"
                />
                <Text variant="muted" className="text-[10px]">
                  {shortDate(p.date)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card
        title="Achievements"
        onOpen={() => router.push('/more/achievements')}
        openLabel="Open achievements">
        {profile.achievements.length === 0 ? (
          <Text variant="muted">No achievements unlocked yet.</Text>
        ) : (
          profile.achievements.map((a) => (
            <View key={a.id} className="flex-row justify-between gap-4">
              <Text variant="muted" className="text-xs">
                {a.label}
              </Text>
              <Text className="text-xs">{shortDate(a.unlocked_at)}</Text>
            </View>
          ))
        )}
      </Card>

      <View className="mt-4 flex-row gap-2">
        <Button variant="outline" className="flex-1" onPress={() => router.push('/more/achievements')}>
          <Icon as={TrophyIcon} size={16} />
          <Text>
            Streak {profile.streak?.current ?? 0} · {profile.streak?.longest ?? 0} best
          </Text>
        </Button>
      </View>

      <Text variant="muted" className="mt-3 text-center">
        Your trainer manages your profile details.
      </Text>

      <Button variant="destructive" className="mt-6" onPress={handleSignOut}>
        <Icon as={LogOutIcon} size={18} />
        <Text className="text-white">Sign out</Text>
      </Button>
    </ScrollView>
  );
}
