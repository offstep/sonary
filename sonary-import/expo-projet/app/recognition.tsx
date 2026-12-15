import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, Track, recognizer, useStore } from '../src/core';
import { Screen, Cover, Chips, s } from '../src/ui';

type Step = 'idle' | 'listening' | 'analyzing' | 'result' | 'none';
const label = { idle: 'Touchez pour écouter', listening: 'Listening...', analyzing: 'Analyse...', result: 'Trouvé', none: 'Moteur de reconnaissance non connecté.' };

export default function Recognition() {
  const [step, setStep] = useState<Step>('idle');
  const [track, setTrack] = useState<Track | null>(null);
  const wave = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const alive = useRef(true);
  const { play, toggle, favorites, playlist } = useStore();
  const busy = step === 'listening' || step === 'analyzing';
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(timer.current); }; }, []);
  useEffect(() => {
    if (!busy) { wave.setValue(0); return; }
    const a = Animated.loop(Animated.timing(wave, { toValue: 1, duration: 1500, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [busy]);
  const start = () => {
    setStep('listening');
    timer.current = setTimeout(async () => {
      setStep('analyzing');
      const r = await recognizer.recognize();
      if (alive.current) { setTrack(r); setStep(r ? 'result' : 'none'); }
    }, 2500);
  };
  return (
    <Screen title="Reconnaître" back>
      <View style={{ height: 300, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ position: 'absolute', width: 170, height: 170, borderRadius: 85, borderWidth: 2, borderColor: C.blue, opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }] }} />
        <Pressable disabled={busy} onPress={start} accessibilityLabel="Lancer la reconnaissance" style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: C.violet, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="pulse" size={76} color="#fff" />
        </Pressable>
      </View>
      <Text style={[s.h2, { textAlign: 'center' }]}>{label[step]}</Text>
      {step === 'none' && <Text style={[s.dim, { textAlign: 'center' }]}>L’interface est prête, mais aucun service de reconnaissance audio n’est encore relié. Je ne simule pas une détection de musique.</Text>}
      {step === 'result' && track && (
        <View style={[s.card, { alignItems: 'center', gap: 10 }]}>
          <Cover track={track} size={140} />
          <Text style={s.h2}>{track.title}</Text><Text style={s.dim}>{track.artist}</Text>
          <Chips value="Écouter" items={['Écouter', playlist.includes(track.id) ? 'Enregistré' : 'Enregistrer', favorites.includes(track.id) ? 'En favori' : 'Favori']}
            onChange={a => a === 'Écouter' ? play(track.id) : toggle(a.startsWith('Enregistr') ? 'playlist' : 'favorites', track.id)} />
        </View>
      )}
    </Screen>
  );
}
