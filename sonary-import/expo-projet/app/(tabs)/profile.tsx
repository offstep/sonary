import { useState } from 'react';
import { View, Text, Switch, Pressable, Linking, TextInput, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { C, useStore } from '../../src/core';
import { Screen, Chips, s } from '../../src/ui';
import { signIn, signOut, signUp, resetPassword } from '../../src/services/auth';

export default function Profile() {
  const [quality, setQuality] = useState('Haute');
  const [taste, setTaste] = useState('Drill');
  const [wifi, setWifi] = useState(true);
  const [gapless, setGapless] = useState(true);
  const { userId, reloadPersonal } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) { Alert.alert('Informations manquantes', 'Saisissez votre e-mail et votre mot de passe.'); return; }
    if (mode === 'signup' && !name.trim()) { Alert.alert('Nom manquant', 'Saisissez votre nom ou pseudo.'); return; }
    if (password.length < 8) { Alert.alert('Mot de passe trop court', 'Utilisez au moins 8 caractères.'); return; }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const result = await signUp(email, password, name);
        if (result.needsEmailConfirmation) {
          Alert.alert('Confirmez votre e-mail', 'Un e-mail de confirmation vous a été envoyé. Validez-le puis connectez-vous.');
          setMode('signin');
        } else {
          await reloadPersonal();
          Alert.alert('Compte créé', 'Votre compte SONARY est prêt.');
        }
      } else {
        await signIn(email, password);
        await reloadPersonal();
        setPassword('');
        Alert.alert('Connexion réussie', 'Vos favoris et votre historique sont synchronisés.');
      }
    } catch (error) {
      Alert.alert('Connexion impossible', error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally { setBusy(false); }
  };

  const logout = async () => {
    setBusy(true);
    try { await signOut(); setPassword(''); Alert.alert('Déconnexion', 'Vous êtes maintenant en mode invité.'); }
    catch (error) { Alert.alert('Erreur', error instanceof Error ? error.message : 'Déconnexion impossible.'); }
    finally { setBusy(false); }
  };

  const forgot = async () => {
    if (!email.trim()) { Alert.alert('E-mail requis', 'Saisissez votre adresse e-mail ci-dessus.'); return; }
    setBusy(true);
    try { await resetPassword(email); Alert.alert('E-mail envoyé', 'Consultez votre boîte de réception pour réinitialiser votre mot de passe.'); }
    catch (error) { Alert.alert('Erreur', error instanceof Error ? error.message : 'Envoi impossible.'); }
    finally { setBusy(false); }
  };

  return (
    <Screen title="Profil">
      <View style={[s.card, s.row]}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.violet }} />
        <View style={{ flex: 1 }}>
          <Text style={s.text}>{userId ? 'Compte SONARY connecté' : 'Mode invité'}</Text>
          <Text style={s.dim}>{userId ? 'Vos favoris et votre historique sont synchronisés.' : 'Connectez-vous pour retrouver votre bibliothèque sur vos appareils.'}</Text>
        </View>
      </View>
      {!userId ? <>
        <Text style={s.h2}>{mode === 'signin' ? 'Connexion' : 'Créer un compte'}</Text>
        {mode === 'signup' && <TextInput value={name} onChangeText={setName} placeholder="Nom ou pseudo" placeholderTextColor={C.dim} autoCapitalize="words" style={field} />}
        <TextInput value={email} onChangeText={setEmail} placeholder="Adresse e-mail" placeholderTextColor={C.dim} autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={field} />
        <TextInput value={password} onChangeText={setPassword} placeholder="Mot de passe (8 caractères minimum)" placeholderTextColor={C.dim} secureTextEntry style={field} />
        <Pressable disabled={busy} onPress={submit} style={[s.card, { backgroundColor: C.violet, alignItems: 'center' }]}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.text}>{mode === 'signin' ? 'Se connecter' : 'Créer mon compte'}</Text>}
        </Pressable>
        {mode === 'signin' && <Pressable onPress={forgot} style={s.card}><Text style={s.text}>Mot de passe oublié ?</Text></Pressable>}
        <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')} style={s.card}>
          <Text style={s.text}>{mode === 'signin' ? 'Créer un compte SONARY' : 'J’ai déjà un compte'}</Text>
        </Pressable>
      </> : <Pressable disabled={busy} onPress={logout} style={s.card}><Text style={s.text}>Se déconnecter</Text></Pressable>}
      <Text style={s.h2}>Genre préféré</Text><Chips items={['Drill', 'Cloud', 'Boom bap', 'Trap', 'Mélodique']} value={taste} onChange={setTaste} />
      <Text style={s.h2}>Qualité audio</Text><Chips items={['Économie', 'Normale', 'Haute']} value={quality} onChange={setQuality} />
      {([['Télécharger en Wi-Fi uniquement', wifi, setWifi], ['Lecture sans blanc', gapless, setGapless]] as const).map(([label, v, set]) => (
        <View key={label} style={[s.card, s.row]}><Text style={[s.text, { flex: 1 }]}>{label}</Text><Switch value={v} onValueChange={set} trackColor={{ true: C.violet }} /></View>
      ))}
      <Text style={s.dim}>Mode sombre : toujours actif.</Text>
      <Pressable style={s.card} onPress={() => router.push('/downloads')}><Text style={s.text}>Stockage et téléchargements</Text></Pressable>
      <Pressable style={s.card} onPress={() => Linking.openSettings()}><Text style={s.text}>Autorisations audio</Text></Pressable>
    </Screen>
  );
}

const field = {
  color: '#FFFFFF', backgroundColor: '#ffffff18', borderColor: '#ffffff40',
  borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13,
  marginBottom: 10, fontSize: 15,
} as const;
