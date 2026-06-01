import React, { useState } from 'react';
import {
  View, Text, Pressable, ScrollView, TextInput,
  StyleSheet, SafeAreaView, StatusBar as RNStatusBar, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';

/* ============================================================================
   Prayer Lock — Expo / React Native (flex-based build)
   Matches the auto-layout Figma frames (7:535, 7:573, 15:*, 16:*).
   These frames use column flex with justify-end / justify-between instead of
   absolute positioning, which maps directly to RN flexbox.

   Fonts: commercial Matter / Rhymes Text → fall back to platform serif + sans.
   Imagery (app icons, cow, hero, gradient text) uses placeholders.
   ========================================================================== */

const BG = '#e5e5de';
const GRAD = ['#fd851d', '#e9021f'];
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
const NAME = 'Ram';

/* ----------------------------- shared bits ------------------------------ */

function BackHeader({ onBack }) {
  return (
    <View style={st.header}>
      <Pressable onPress={onBack} hitSlop={12} style={st.backBtn}>
        <Text style={{ fontSize: 22, color: '#000' }}>←</Text>
      </Pressable>
    </View>
  );
}

function GradientButton({ label, onPress, disabled }) {
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={{ width: '100%', opacity: disabled ? 0.5 : 1 }}>
      <LinearGradient colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={st.gbtn}>
        <Text style={st.gbtnText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

function Footer({ children }) {
  return <View style={st.footer}>{children}</View>;
}

function ProgressBar({ pct }) {
  return (
    <View style={st.progressWrap}>
      <View style={st.progressTrack}>
        <LinearGradient colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ height: 8, width: `${Math.max(6, pct)}%`, borderRadius: 20 }} />
      </View>
    </View>
  );
}

function Check({ size = 14 }) {
  return <Text style={{ fontSize: size, color: '#fff', fontWeight: '900' }}>✓</Text>;
}

function OptionCard({ emoji, label, selected, onPress, checkSize = 20 }) {
  return (
    <Pressable onPress={onPress} style={st.optionCard}>
      {emoji ? <Text style={{ fontSize: 16 }}>{emoji}</Text> : null}
      <Text style={st.optionLabel}>{label}</Text>
      <View style={{ width: checkSize, height: checkSize, alignItems: 'center', justifyContent: 'center' }}>
        {selected && (
          <View style={{ width: checkSize, height: checkSize, borderRadius: checkSize / 2, backgroundColor: '#22a447', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={checkSize * 0.6} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const APPS = [
  { bg: '#d62976', label: '📷' },
  { bg: '#1b5e20', label: '💬' },
  { bg: '#0866ff', label: 'f' },
  { bg: '#f59e0b', label: '🍬' },
];
function AppRow({ locked }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {APPS.map((a, i) => (
        <View key={i} style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: a.bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <Text style={{ fontSize: 20, color: '#fff' }}>{a.label}</Text>
          {locked && (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ fontSize: 18 }}>🔒</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/* Screen frame: a column that fills the phone; content bottom-aligned by default */
function Frame({ children, justify = 'flex-end', header, progress }) {
  return (
    <View style={st.frame}>
      {header}
      {progress != null && <ProgressBar pct={progress} />}
      <View style={{ flex: 1, justifyContent: justify, width: '100%' }}>{children}</View>
    </View>
  );
}

function GradientText({ children, style }) {
  return <Text style={[style, { color: '#e9021f' }]}>{children}</Text>;
}

/* ------------------------------- screens -------------------------------- */

function ScreenGetStarted({ go }) {
  return (
    <View style={st.frame}>
      <View style={{ alignItems: 'flex-end', padding: 16 }}>
        <Text style={st.bodyMed}>Log In</Text>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 40 }}>🕉️</Text>
        <Text style={{ fontSize: 44, marginTop: 6 }}>🍀</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <Text style={st.serif}>Prayer Lock can help you choose God first</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 }}>
        <GradientButton label="Get Started" onPress={go} />
      </View>
      <View style={{ padding: 16, alignItems: 'center' }}>
        <Text style={[st.bodyReg, { textAlign: 'center' }]}>
          By signing up, you agree to our <Text style={{ textDecorationLine: 'underline' }}>Terms</Text> & <Text style={{ textDecorationLine: 'underline' }}>Privacy Policy</Text>
        </Text>
      </View>
    </View>
  );
}

function ScreenLanguage({ go, state, setState }) {
  const langs = ['English', 'Hindi', 'Hinglish'];
  return (
    <Frame justify="flex-end">
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
        <Text style={st.h1}>Select Your Language</Text>
        <Text style={st.sub}>Please update to your preferred language</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32, gap: 16 }}>
        {langs.map((l) => <OptionCard key={l} label={l} selected={state.lang === l} onPress={() => setState({ ...state, lang: l })} checkSize={24} />)}
      </View>
      <Footer><GradientButton label="Continue" onPress={go} disabled={!state.lang} /></Footer>
    </Frame>
  );
}

function ScreenDisplay({ go, back, lines, button = 'Next', icons, disabled }) {
  return (
    <Frame justify="flex-end" header={<BackHeader onBack={back} />}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 20 }}>
        <Text style={st.serif}>{lines}</Text>
      </View>
      {icons ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 }}>
          <AppRow locked={icons === 'locked'} />
        </View>
      ) : null}
      <Footer><GradientButton label={button} onPress={go} disabled={disabled} /></Footer>
    </Frame>
  );
}

function ScreenIntro({ go, back }) {
  return (
    <Frame justify="flex-end" header={<BackHeader onBack={back} />}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
        <Text style={st.serif}>{NAME}, answer these questions honestly</Text>
        <Text style={st.sub}>they will help determine where you are at in your relationship with God, to personalise your journey to get closer with God.</Text>
      </View>
      <Footer><GradientButton label="Let's Start" onPress={go} /></Footer>
    </Frame>
  );
}

function ScreenQuestion({ go, back, title, subtitle, options, value, setValue, pct }) {
  return (
    <Frame justify="flex-start" header={<BackHeader onBack={back} />} progress={pct}>
      <View style={{ paddingHorizontal: 16, paddingTop: 24, gap: 24 }}>
        <View style={{ gap: 8 }}>
          <Text style={st.h1}>{title}</Text>
          {subtitle ? <Text style={st.sub}>{subtitle}</Text> : null}
        </View>
        <View style={{ gap: 16 }}>
          {options.map((o, i) => <OptionCard key={i} emoji={o.emoji} label={o.label} selected={value === i} onPress={() => setValue(i)} />)}
        </View>
      </View>
      <Footer><GradientButton label="Continue" onPress={go} disabled={value == null} /></Footer>
    </Frame>
  );
}

function ScreenMulti({ go, back, title, subtitle, options, value, setValue, max = 3, pct }) {
  const toggle = (i) => {
    if (value.includes(i)) setValue(value.filter((x) => x !== i));
    else if (value.length < max) setValue([...value, i]);
  };
  return (
    <Frame justify="flex-start" header={<BackHeader onBack={back} />} progress={pct}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, gap: 24, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 8 }}>
          <Text style={st.h1}>{title}</Text>
          {subtitle ? <Text style={st.sub}>{subtitle}</Text> : null}
        </View>
        <View style={{ gap: 16 }}>
          {options.map((o, i) => <OptionCard key={i} emoji={o.emoji} label={o.label} selected={value.includes(i)} onPress={() => toggle(i)} />)}
        </View>
      </ScrollView>
      <Footer><GradientButton label="Continue" onPress={go} disabled={value.length === 0} /></Footer>
    </Frame>
  );
}

function ScreenSlider({ go, back, title, value, setValue, unit, min, max, pct }) {
  return (
    <Frame justify="flex-end" header={<BackHeader onBack={back} />} progress={pct}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 24 }}>
        <View style={{ gap: 8 }}>
          <Text style={st.sub}>Be honest</Text>
          <Text style={st.h1}>{title}</Text>
        </View>
        <View>
          <Text style={{ fontSize: 40, fontWeight: '500', color: '#000' }}>{value}</Text>
          <Text style={[st.sub, { marginTop: 4 }]}>{unit}</Text>
        </View>
        <Slider style={{ width: '100%', height: 40 }} minimumValue={min} maximumValue={max} step={1}
          value={value} onValueChange={(v) => setValue(Math.round(v))}
          minimumTrackTintColor="#fd851d" maximumTrackTintColor="rgba(0,0,0,0.1)" thumbTintColor="#ffffff" />
      </View>
      <Footer><GradientButton label="Continue" onPress={go} /></Footer>
    </Frame>
  );
}

function ScreenStat({ go, back, emoji, before, highlight, after }) {
  return (
    <Frame justify="flex-end" header={<BackHeader onBack={back} />}>
      {emoji ? <View style={{ paddingHorizontal: 16 }}><Text style={{ fontSize: 66 }}>{emoji}</Text></View> : null}
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 20 }}>
        <Text style={st.serif}>{before}<GradientText style={st.serif}>{highlight}</GradientText>{after}</Text>
      </View>
      <Footer><GradientButton label="Continue" onPress={go} /></Footer>
    </Frame>
  );
}

function ScreenPreparing({ go }) {
  return (
    <Frame justify="flex-end">
      <View style={{ alignItems: 'flex-start', paddingHorizontal: 16 }}>
        <Text style={{ fontSize: 90 }}>🐮</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <Text style={st.serif}>Preparing your prayer life...</Text>
      </View>
      <Footer><GradientButton label="Continue" onPress={go} /></Footer>
    </Frame>
  );
}

function ScreenName({ go, back, state, setState }) {
  const name = state.name || '';
  return (
    <View style={st.frame}>
      <BackHeader onBack={back} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, gap: 16 }}>
        <Text style={[st.h1, { textAlign: 'center' }]}>What should we call you?</Text>
        <TextInput
          value={name}
          onChangeText={(t) => setState({ ...state, name: t })}
          placeholder="Your name"
          placeholderTextColor="rgba(0,0,0,0.3)"
          autoFocus
          style={{ fontSize: 48, fontWeight: '600', color: '#000', textAlign: 'center', width: '100%' }}
        />
      </View>
      <Footer><GradientButton label="Continue" onPress={go} disabled={!name} /></Footer>
    </View>
  );
}

function ScreenThanks({ go, withSteps }) {
  return (
    <Frame justify="flex-end">
      <View style={{ paddingHorizontal: 16 }}><Text style={{ fontSize: 66 }}>🕊️</Text></View>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
        <Text style={st.serif}>{NAME}, thank you for your honesty.</Text>
        <Text style={st.sub}>Prayer Lock is here to walk with you, here's how it works.</Text>
      </View>
      {withSteps && (
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 16 }}>
          {['Share how you\'re feeling today', 'Pray to your God', 'Unlock and use your apps'].map((t) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <LinearGradient colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }}>
                <Check size={8} />
              </LinearGradient>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#000' }}>{t}</Text>
            </View>
          ))}
        </View>
      )}
      <Footer><GradientButton label={withSteps ? "Let's Start Your Journey" : 'Continue'} onPress={go} /></Footer>
    </Frame>
  );
}

function ScreenSocial({ go, back }) {
  const Card = () => (
    <View style={{ width: 260, gap: 12, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.15)', borderRadius: 16, backgroundColor: '#fff', padding: 16 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>{[0, 1, 2, 3, 4].map((i) => <Text key={i} style={{ color: '#fd851d', fontSize: 16 }}>★</Text>)}</View>
      <Text style={st.sub}>Prayer Lock helped me put God before my phone every single morning. Life changing.</Text>
      <Text style={st.sub}>— Aubs Aub</Text>
    </View>
  );
  return (
    <Frame justify="center" header={<BackHeader onBack={back} />}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }} style={{ flexGrow: 0 }}>
        <Card /><Card /><Card />
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, marginTop: 24 }}>
        <Text style={st.serif}><GradientText style={st.serif}>20,000+</GradientText> believers are choosing God over their screens</Text>
      </View>
      <Footer><GradientButton label="Continue" onPress={go} /></Footer>
    </Frame>
  );
}

/* ------------------------------- router --------------------------------- */

export default function App() {
  const [idx, setIdx] = useState(0);
  const [state, setState] = useState({ lang: null, name: '', phoneHrs: 4, prayDays: 4, goals: [], thriving: [] });
  const go = () => setIdx((i) => Math.min(i + 1, steps.length - 1));
  const back = () => setIdx((i) => Math.max(i - 1, 0));
  const up = (k, v) => setState((s) => ({ ...s, [k]: v }));

  const steps = [
    () => <ScreenGetStarted go={go} />,
    () => <ScreenLanguage go={go} state={state} setState={setState} />,
    () => <ScreenDisplay go={go} back={back} icons="locked" disabled lines={"It's simple.\nOnce a day, we block your apps"} />,
    () => <ScreenDisplay go={go} back={back} icons="unlocked" lines="Once you pray, your apps unlock" />,
    () => <ScreenDisplay go={go} back={back} lines="Ready to step out of the old and into the new?" />,
    () => <ScreenIntro go={go} back={back} />,
    () => <ScreenQuestion go={go} back={back} title="How old are you?" pct={10}
            options={[{ label: '14-24' }, { label: '25-34' }, { label: '35-44' }, { label: '45-54' }, { label: '55+' }]}
            value={state.age} setValue={(v) => up('age', v)} />,
    () => <ScreenQuestion go={go} back={back} title="What's your sex?" pct={16}
            options={[{ emoji: '🙋🏻‍♂️', label: 'Man' }, { emoji: '🙋🏻‍♀️', label: 'Woman' }, { emoji: '🙋🏻', label: 'Prefer not to say' }]}
            value={state.sex} setValue={(v) => up('sex', v)} />,
    () => <ScreenQuestion go={go} back={back} title="What is your christian denomination?" subtitle="To make sure the prayers and the scriptures feel right for you" pct={22}
            options={[{ emoji: '✝️', label: 'Catholic' }, { emoji: '✝️', label: 'Protestant' }, { emoji: '✝️', label: 'Orthodox' }, { emoji: '✝️', label: 'Non-denominational' }, { emoji: '🤔', label: 'Not sure' }]}
            value={state.denom} setValue={(v) => up('denom', v)} />,
    () => <ScreenQuestion go={go} back={back} title="What's the main thing that gets in the way of that thriving faith you want?" pct={28}
            options={[{ emoji: '📱', label: 'Phone & social media distraction' }, { emoji: '🌀', label: 'Lack of focus or wandering thoughts' }, { emoji: '🌵', label: "Lack of motivation or feeling 'dry'" }, { emoji: '⏰', label: 'Busyness and lack of time' }, { emoji: '🙏', label: 'Not knowing what to say in prayer' }]}
            value={state.block} setValue={(v) => up('block', v)} />,
    () => <ScreenMulti go={go} back={back} title="What do you want to achieve with prayer lock?" subtitle="You can choose up to 3" pct={34}
            options={[{ emoji: '🙏', label: 'Put God first, before my phone' }, { emoji: '🔁', label: 'Build a consistent prayer habit' }, { emoji: '❤️‍🔥', label: 'Deepen my connection with God' }, { emoji: '✌️', label: 'Find peace in a chaotic world' }, { emoji: '🌅', label: 'Start my day with intention, not distractions' }]}
            value={state.goals} setValue={(v) => up('goals', v)} />,
    () => <ScreenMulti go={go} back={back} title="Thinking bigger, what does a thriving faith look like to you?" pct={42}
            options={[{ emoji: '❤️‍🔥', label: "Trusting God's plan, even when it's hard" }, { emoji: '🔁', label: 'Living out my faith with integrity' }, { emoji: '🤝', label: 'Using my gifts to serve others' }, { emoji: '📖', label: 'Building my life on the word of God' }]}
            value={state.thriving} setValue={(v) => up('thriving', v)} />,
    () => <ScreenQuestion go={go} back={back} title="And how would you describe your relationship with God right now?" pct={50}
            options={[{ emoji: '🔁', label: 'It has its ups and downs' }, { emoji: '🌫️', label: 'Feeling a bit distant lately' }, { emoji: '🌱', label: 'Just starting or rebuilding' }, { emoji: '🤝', label: 'Close and consistent' }]}
            value={state.rel} setValue={(v) => up('rel', v)} />,
    () => <ScreenSlider go={go} back={back} title="How long are you on your phone each day?" unit="hrs/day" min={1} max={16} pct={58}
            value={state.phoneHrs} setValue={(v) => up('phoneHrs', v)} />,
    () => <ScreenSlider go={go} back={back} title="How often do you pray per week?" unit="days/week" min={0} max={7} pct={66}
            value={state.prayDays} setValue={(v) => up('prayDays', v)} />,
    () => <ScreenStat go={go} back={back} emoji="🤯" before={`${NAME}, at this rate you're going to spend `} highlight="9 years" after=" of your life on your phone." />,
    () => <ScreenStat go={go} back={back} before="...but the good news is, we'll help you give " highlight="9 years back to God." after="" />,
    () => <ScreenPreparing go={go} />,
    () => <ScreenName go={go} back={back} state={state} setState={setState} />,
    () => <ScreenThanks go={go} withSteps={false} />,
    () => <ScreenThanks go={go} withSteps />,
    () => <ScreenSocial go={go} back={back} />,
  ];

  return (
    <SafeAreaView style={st.root}>
      <RNStatusBar barStyle="dark-content" />
      <View style={st.devBar}>
        <Pressable onPress={back} disabled={idx === 0} style={[st.devBtn, idx === 0 && { opacity: 0.4 }]}><Text>‹ Prev</Text></Pressable>
        <Text style={{ fontSize: 13, color: 'rgba(0,0,0,0.6)' }}>{idx + 1} / {steps.length}</Text>
        <Pressable onPress={go} disabled={idx === steps.length - 1} style={[st.devBtn, idx === steps.length - 1 && { opacity: 0.4 }]}><Text>Next ›</Text></Pressable>
      </View>
      <View style={st.phone}>{steps[idx]()}</View>
    </SafeAreaView>
  );
}

/* ------------------------------- styles --------------------------------- */

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#cfcfc7', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 16 },
  devBar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  devBtn: { borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.2)', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  phone: { width: 360, height: 760, backgroundColor: BG, borderRadius: 28, overflow: 'hidden' },
  frame: { flex: 1, backgroundColor: BG },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  backBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 16, width: '100%' },
  gbtn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: '#9d4602' },
  gbtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  progressWrap: { paddingHorizontal: 16, paddingVertical: 6 },
  progressTrack: { height: 8, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.1)', overflow: 'hidden' },
  optionCard: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, width: '100%', borderRadius: 12, backgroundColor: '#fff', paddingVertical: 13, paddingHorizontal: 16, borderBottomWidth: 4, borderBottomColor: '#dadada' },
  optionLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: '#000' },
  h1: { fontSize: 24, fontWeight: '600', color: '#000', letterSpacing: -0.24 },
  sub: { fontSize: 14, fontWeight: '500', color: '#000', opacity: 0.6, letterSpacing: -0.14 },
  serif: { fontFamily: SERIF, fontSize: 40, lineHeight: 48, color: '#000', letterSpacing: -1 },
  bodyMed: { fontSize: 16, fontWeight: '500', color: '#000', letterSpacing: -0.16 },
  bodyReg: { fontSize: 14, lineHeight: 20, color: '#000' },
});
