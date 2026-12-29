import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Switch, Text,
  TextInput, View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

type Lang = "tg" | "ru" | "en";
type Theme = "dark" | "light";
type Goal = {
  id: string; title: string; duration: number; createdAt: string;
  reminder: string; repeat: "daily" | "weekly" | "custom";
  weekdays: number[]; completions: string[]; archived?: boolean;
};

const DAYS = [0,1,2,3,4,5,6];
const dayNames: Record<Lang,string[]> = {
  tg: ["Якш","Душ","Сеш","Чор","Пан","Ҷум","Шан"],
  ru: ["Вс","Пн","Вт","Ср","Чт","Пт","Сб"],
  en: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
};
const tr: Record<Lang, Record<string,string>> = {
  tg: {
    home:"Имрӯз", calendar:"Тақвим", stats:"Омор", settings:"Танзимот",
    hello:"Ҳар рӯз як қадам ба пеш.", today:"Ҳадафҳои имрӯз", empty:"Ҳоло ҳадаф надоред",
    emptySub:"Ҳадафи аввалини худро илова кунед ва оғоз намоед.",
    add:"Иловаи ҳадаф", newGoal:"Ҳадафи нав", title:"Номи ҳадаф", titleHint:"Масалан: Китоб хондан",
    duration:"Давомнокӣ", reminder:"Вақти ёдрасӣ", repeat:"Такрор", daily:"Ҳар рӯз",
    weekly:"Ҳар ҳафта", custom:"Рӯзҳои интихобшуда", save:"Сабт кардан", cancel:"Бекор",
    done:"Иҷро шуд", undo:"Бекор кардани иҷро", completed:"Иҷрошуда", pending:"Дар интизорӣ",
    missed:"Иҷро нашуд", days:"рӯз", streak:"Рӯзҳои пайдарпай", total:"Ҳамагӣ иҷро шуд",
    active:"Ҳадафҳои фаъол", progress:"Пешрафт", noGoals:"Ҳадаф нест",
    theme:"Намуди барнома", dark:"Торик", light:"Равшан", language:"Забон",
    reminders:"Ёдраскуниҳо", on:"Фаъол", off:"Хомӯш", archive:"Бойгонӣ",
    archiveGoal:"Ба бойгонӣ гузоштан", delete:"Нест кардан", confirmDelete:"Ҳадафро нест мекунед?",
    archived:"Ҳадаф ба бойгонӣ гузошта шуд", chooseDays:"Рӯзҳоро интихоб кунед",
    todayDone:"Имрӯз иҷро шуд", noTasks:"Барои имрӯз ҳадафи ба нақша гирифташуда нест.",
    durationCustom:"Давомнокии дигар", remaining:"Боқӣ мондааст", all:"Ҳама",
    back:"Бозгашт", noHistory:"Ҳоло таърихи иҷро нест", goal:"Ҳадаф",
    notificationsDenied:"Иҷозати огоҳинома дода нашуд. Онро аз танзимоти телефон фаъол кунед.",
    welcome:"Хуш омадед ба MyLife", subtitle:"Ҳадафҳои хурд. Тағйироти калон."
  },
  ru: {
    home:"Сегодня", calendar:"Календарь", stats:"Статистика", settings:"Настройки",
    hello:"Каждый день — шаг вперёд.", today:"Цели на сегодня", empty:"Пока нет целей",
    emptySub:"Добавьте первую цель и начните движение.", add:"Добавить цель",
    newGoal:"Новая цель", title:"Название цели", titleHint:"Например: Читать книгу",
    duration:"Длительность", reminder:"Время напоминания", repeat:"Повтор",
    daily:"Каждый день", weekly:"Каждую неделю", custom:"Выбранные дни",
    save:"Сохранить", cancel:"Отмена", done:"Выполнено", undo:"Отменить выполнение",
    completed:"Выполнено", pending:"Ожидает", missed:"Не выполнено", days:"дней",
    streak:"Дней подряд", total:"Всего выполнено", active:"Активные цели",
    progress:"Прогресс", noGoals:"Нет целей", theme:"Тема приложения",
    dark:"Тёмная", light:"Светлая", language:"Язык", reminders:"Напоминания",
    on:"Вкл.", off:"Выкл.", archive:"Архив", archiveGoal:"В архив",
    delete:"Удалить", confirmDelete:"Удалить эту цель?", archived:"Цель перемещена в архив",
    chooseDays:"Выберите дни", todayDone:"Сегодня выполнено",
    noTasks:"На сегодня нет запланированных целей.", durationCustom:"Другая длительность",
    remaining:"Осталось", all:"Все", back:"Назад", noHistory:"Истории пока нет",
    goal:"Цель", notificationsDenied:"Разрешение на уведомления не получено. Включите его в настройках телефона.",
    welcome:"Добро пожаловать в MyLife", subtitle:"Маленькие цели. Большие перемены."
  },
  en: {
    home:"Today", calendar:"Calendar", stats:"Statistics", settings:"Settings",
    hello:"One step forward every day.", today:"Today's goals", empty:"No goals yet",
    emptySub:"Add your first goal and get started.", add:"Add goal", newGoal:"New goal",
    title:"Goal name", titleHint:"For example: Read a book", duration:"Duration",
    reminder:"Reminder time", repeat:"Repeat", daily:"Every day", weekly:"Every week",
    custom:"Selected days", save:"Save goal", cancel:"Cancel", done:"Completed",
    undo:"Undo completion", completed:"Completed", pending:"Pending", missed:"Missed",
    days:"days", streak:"Current streak", total:"Total completed", active:"Active goals",
    progress:"Progress", noGoals:"No goals", theme:"App theme", dark:"Dark",
    light:"Light", language:"Language", reminders:"Reminders", on:"On", off:"Off",
    archive:"Archive", archiveGoal:"Move to archive", delete:"Delete",
    confirmDelete:"Delete this goal?", archived:"Goal moved to archive",
    chooseDays:"Choose weekdays", todayDone:"Completed today",
    noTasks:"No goals scheduled for today.", durationCustom:"Custom duration",
    remaining:"remaining", all:"All", back:"Back", noHistory:"No history yet",
    goal:"Goal", notificationsDenied:"Notification permission was not granted. Enable it in phone settings.",
    welcome:"Welcome to MyLife", subtitle:"Small goals. Big changes."
  }
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const startOfDay = (s: string) => new Date(`${s}T00:00:00`);
const palette = {
  dark: { bg:"#0B1020", surface:"#151D32", surface2:"#1C2740", text:"#F4F6FF", muted:"#929DB5", line:"#28334C", accent:"#8878FF", accent2:"#38C9B5", danger:"#FF6B78" },
  light:{ bg:"#F5F6FC", surface:"#FFFFFF", surface2:"#EEF0FA", text:"#172039", muted:"#77809A", line:"#E3E6F0", accent:"#6558E8", accent2:"#119D8C", danger:"#D94D62" }
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false,
    shouldShowBanner: true, shouldShowList: true
  })
});

export default function App() {
  const [goals,setGoals] = useState<Goal[]>([]);
  const [lang,setLang] = useState<Lang>("tg");
  const [theme,setTheme] = useState<Theme>("dark");
  const [tab,setTab] = useState<"home"|"calendar"|"stats"|"settings">("home");
  const [modal,setModal] = useState(false);
  const [title,setTitle] = useState("");
  const [duration,setDuration] = useState(30);
  const [customDuration,setCustomDuration] = useState("");
  const [reminder,setReminder] = useState("20:00");
  const [repeat,setRepeat] = useState<"daily"|"weekly"|"custom">("daily");
  const [weekdays,setWeekdays] = useState<number[]>([1,2,3,4,5,6,0]);
  const [selectedDate,setSelectedDate] = useState(todayKey());
  const [showArchived,setShowArchived] = useState(false);
  const [loaded,setLoaded] = useState(false);

  const t = tr[lang];
  const c = palette[theme];
  const styles = useMemo(() => makeStyles(c),[theme]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("mylife-v1");
        if (raw) {
          const data = JSON.parse(raw);
          setGoals(data.goals || []);
          setLang(data.lang || "tg");
          setTheme(data.theme || "dark");
        }
      } catch {}
      setLoaded(true);
    })();
    Notifications.requestPermissionsAsync().catch(()=>{});
  },[]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem("mylife-v1",JSON.stringify({goals,lang,theme})).catch(()=>{});
  },[goals,lang,theme,loaded]);

  const activeGoals = goals.filter(g=>!g.archived);
  const archivedGoals = goals.filter(g=>g.archived);
  const isScheduled = (g: Goal, date: Date) => {
    const day = date.getDay();
    if (g.repeat==="daily") return true;
    if (g.repeat==="weekly") return day===new Date(g.createdAt).getDay();
    return g.weekdays.includes(day);
  };
  const isInDuration = (g: Goal, date: Date) => {
    const created = startOfDay(g.createdAt.slice(0,10));
    const diff = Math.floor((startOfDay(dateKey(date)).getTime()-created.getTime())/86400000);
    return diff>=0 && diff<g.duration;
  };
  const scheduledFor = (g: Goal, date: Date) => isInDuration(g,date) && isScheduled(g,date);
  const today = new Date();
  const todaysGoals = activeGoals.filter(g=>scheduledFor(g,today));
  const doneToday = todaysGoals.filter(g=>g.completions.includes(todayKey())).length;
  const completionCount = activeGoals.reduce((n,g)=>n+g.completions.length,0);

  const scheduleReminder = async (g: Goal) => {
    try {
      const [hh,mm] = g.reminder.split(":").map(Number);
      await Notifications.scheduleNotificationAsync({
        content:{title:"MyLife",body:`Вақти иҷрои ҳадаф: ${g.title}`,sound:true},
        trigger:{type:Notifications.SchedulableTriggerInputTypes.CALENDAR,hour:hh,minute:mm, repeats:true}
      });
    } catch {}
  };

  const addGoal = async () => {
    const clean = title.trim();
    if (!clean) { Alert.alert(t.title,t.titleHint); return; }
    const d = Math.max(1,Math.min(3650,Number(customDuration)||duration));
    const g: Goal = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
      title:clean,duration:d,createdAt:new Date().toISOString(),reminder,
      repeat,weekdays:repeat==="custom"?weekdays:[]
      ,completions:[]
    };
    setGoals(old=>[g,...old]);
    await scheduleReminder(g);
    setTitle(""); setDuration(30); setCustomDuration(""); setRepeat("daily");
    setWeekdays(DAYS); setModal(false);
  };

  const toggleDone = (g: Goal, date=todayKey()) => {
    setGoals(old=>old.map(x=>x.id===g.id?{
      ...x,completions:x.completions.includes(date)?x.completions.filter(v=>v!==date):[...x.completions,date]
    }:x));
  };
  const removeGoal = (g: Goal) => Alert.alert(t.delete,t.confirmDelete,[
    {text:t.cancel,style:"cancel"},
    {text:t.delete,style:"destructive",onPress:()=>setGoals(old=>old.filter(x=>x.id!==g.id))}
  ]);
  const moveArchive = (g: Goal) => {
    setGoals(old=>old.map(x=>x.id===g.id?{...x,archived:!x.archived}:x));
    Alert.alert("MyLife",t.archived);
  };

  const getStreak = (g: Goal) => {
    let count=0, d=new Date();
    if (!g.completions.includes(dateKey(d))) d.setDate(d.getDate()-1);
    while (g.completions.includes(dateKey(d))) { count++; d.setDate(d.getDate()-1); }
    return count;
  };

  const Header = ({title:heading,sub}: {title:string;sub?:string}) => (
    <View style={styles.header}>
      <View><Text style={styles.brand}>MYLIFE</Text><Text style={styles.heading}>{heading}</Text>{sub?<Text style={styles.muted}>{sub}</Text>:null}</View>
      <View style={styles.avatar}><Text style={styles.avatarText}>M</Text></View>
    </View>
  );

  const GoalCard = ({goal,date=todayKey()}: {goal:Goal;date?:string}) => {
    const done=goal.completions.includes(date);
    const dayDate=startOfDay(date);
    const scheduled=scheduledFor(goal,dayDate);
    const elapsed=Math.max(0,Math.floor((dayDate.getTime()-startOfDay(goal.createdAt.slice(0,10)).getTime())/86400000));
    const pct=Math.min(100,Math.round((goal.completions.length/Math.max(1,goal.duration))*100));
    return (
      <View style={styles.goalCard}>
        <View style={styles.cardTop}>
          <View style={styles.goalIcon}><Text style={styles.goalIconText}>✦</Text></View>
          <View style={{flex:1}}>
            <Text style={styles.goalTitle}>{goal.title}</Text>
            <Text style={styles.goalMeta}>{goal.reminder}  ·  {goal.duration} {t.days}</Text>
          </View>
          {scheduled ? <View style={[styles.statusDot,{backgroundColor:done?c.accent2:c.accent}]} /> : null}
        </View>
        <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${pct}%`}]} /></View>
        <View style={styles.cardBottom}>
          <Text style={styles.smallMuted}>{Math.min(elapsed+1,goal.duration)}/{goal.duration} {t.days}</Text>
          {scheduled ? (
            <Pressable onPress={()=>toggleDone(goal,date)} style={[styles.doneButton,done&&styles.doneButtonActive]}>
              <Text style={[styles.doneText,done&&styles.doneTextActive]}>{done?`✓ ${t.completed}`:t.done}</Text>
            </Pressable>
          ) : <Text style={styles.smallMuted}>—</Text>}
        </View>
        <View style={styles.cardActions}>
          <Text style={styles.smallMuted}>🔥 {getStreak(goal)} {t.streak.toLowerCase()}</Text>
          <Pressable onPress={()=>moveArchive(goal)}><Text style={styles.actionText}>{goal.archived?t.back:t.archiveGoal}</Text></Pressable>
          <Pressable onPress={()=>removeGoal(goal)}><Text style={[styles.actionText,{color:c.danger}]}>{t.delete}</Text></Pressable>
        </View>
      </View>
    );
  };

  const Home = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title={t.home} sub={t.hello}/>
      <View style={styles.hero}>
        <View style={{flex:1}}>
          <Text style={styles.heroLabel}>{t.today.toUpperCase()}</Text>
          <Text style={styles.heroNumber}>{doneToday}<Text style={styles.heroTotal}> / {todaysGoals.length}</Text></Text>
          <Text style={styles.heroSub}>{t.progress}</Text>
        </View>
        <View style={styles.heroRing}><Text style={styles.heroRingText}>{todaysGoals.length?Math.round(doneToday/todaysGoals.length*100):0}%</Text></View>
      </View>
      <View style={styles.sectionRow}><Text style={styles.sectionTitle}>{t.today}</Text><Text style={styles.smallMuted}>{today.toLocaleDateString(lang==="tg"?"tg-TJ":lang==="ru"?"ru-RU":"en-US",{weekday:"long",day:"numeric",month:"long"})}</Text></View>
      {todaysGoals.length===0 ? <View style={styles.emptyCard}><Text style={styles.emptyIcon}>✧</Text><Text style={styles.emptyTitle}>{activeGoals.length?t.noTasks:t.empty}</Text><Text style={styles.emptySub}>{activeGoals.length?"":t.emptySub}</Text><Pressable onPress={()=>setModal(true)} style={styles.primaryButton}><Text style={styles.primaryText}>＋ {t.add}</Text></Pressable></View> :
        todaysGoals.map(g=><GoalCard key={g.id} goal={g}/>)}
      {activeGoals.length>0?<Pressable onPress={()=>setModal(true)} style={styles.addWide}><Text style={styles.addWideText}>＋  {t.add}</Text></Pressable>:null}
    </ScrollView>
  );

  const Calendar = () => {
    const [year,month] = selectedDate.split("-").map(Number);
    const first = new Date(year,month-1,1);
    const offset = first.getDay();
    const count = new Date(year,month,0).getDate();
    const cells = [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>i+1)];
    return <ScrollView contentContainerStyle={styles.page}>
      <Header title={t.calendar}/>
      <View style={styles.monthHead}>
        <Pressable onPress={()=>setSelectedDate(dateKey(new Date(year,month-2,1)))}><Text style={styles.monthArrow}>‹</Text></Pressable>
        <Text style={styles.monthTitle}>{first.toLocaleDateString(lang==="tg"?"tg-TJ":lang==="ru"?"ru-RU":"en-US",{month:"long",year:"numeric"})}</Text>
        <Pressable onPress={()=>setSelectedDate(dateKey(new Date(year,month,1)))}><Text style={styles.monthArrow}>›</Text></Pressable>
      </View>
      <View style={styles.calendarGrid}>{dayNames[lang].map((d,i)=><Text key={i} style={styles.weekday}>{d}</Text>)}
        {cells.map((day,i)=>{
          if(!day)return <View key={`blank${i}`} style={styles.dayCell}/>;
          const key=dateKey(new Date(year,month-1,day));
          const scheduled=activeGoals.filter(g=>scheduledFor(g,startOfDay(key)));
          const completed=scheduled.filter(g=>g.completions.includes(key)).length;
          const selected=selectedDate===key;
          return <Pressable key={key} onPress={()=>setSelectedDate(key)} style={[styles.dayCell,selected&&styles.daySelected]}>
            <Text style={[styles.dayNumber,selected&&styles.dayNumberSelected]}>{day}</Text>
            {scheduled.length>0?<View style={[styles.dayDot,{backgroundColor:completed===scheduled.length?c.accent2:c.accent}]}/>:null}
          </Pressable>;
        })}
      </View>
      <Text style={styles.sectionTitle}>{selectedDate}</Text>
      {activeGoals.filter(g=>scheduledFor(g,startOfDay(selectedDate))).length===0?
        <Text style={styles.muted}>{t.noTasks}</Text>:
        activeGoals.filter(g=>scheduledFor(g,startOfDay(selectedDate))).map(g=><GoalCard key={g.id} goal={g} date={selectedDate}/>)}
    </ScrollView>;
  };

  const Stats = () => {
    const totalScheduled=activeGoals.reduce((n,g)=>n+g.completions.length,0);
    const best=activeGoals.reduce((m,g)=>Math.max(m,getStreak(g)),0);
    return <ScrollView contentContainerStyle={styles.page}>
      <Header title={t.stats} sub={t.progress}/>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}><Text style={styles.statIcon}>✓</Text><Text style={styles.statValue}>{totalScheduled}</Text><Text style={styles.statLabel}>{t.total}</Text></View>
        <View style={styles.statCard}><Text style={styles.statIcon}>🔥</Text><Text style={styles.statValue}>{best}</Text><Text style={styles.statLabel}>{t.streak}</Text></View>
        <View style={styles.statCard}><Text style={styles.statIcon}>◎</Text><Text style={styles.statValue}>{activeGoals.length}</Text><Text style={styles.statLabel}>{t.active}</Text></View>
        <View style={styles.statCard}><Text style={styles.statIcon}>✦</Text><Text style={styles.statValue}>{todaysGoals.length?Math.round(doneToday/todaysGoals.length*100):0}%</Text><Text style={styles.statLabel}>{t.todayDone}</Text></View>
      </View>
      <Text style={styles.sectionTitle}>{t.active}</Text>
      {activeGoals.length===0?<Text style={styles.muted}>{t.noGoals}</Text>:activeGoals.map(g=><View key={g.id} style={styles.statGoal}>
        <View style={{flex:1}}><Text style={styles.goalTitle}>{g.title}</Text><Text style={styles.smallMuted}>{g.completions.length} / {g.duration} {t.days}</Text></View>
        <Text style={styles.statPercent}>{Math.min(100,Math.round(g.completions.length/g.duration*100))}%</Text>
      </View>)}
    </ScrollView>;
  };

  const Settings = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title={t.settings}/>
      <Text style={styles.sectionTitle}>{t.language}</Text>
      <View style={styles.choiceRow}>{(["tg","ru","en"] as Lang[]).map(l=><Pressable key={l} onPress={()=>setLang(l)} style={[styles.choice,lang===l&&styles.choiceActive]}><Text style={[styles.choiceText,lang===l&&styles.choiceTextActive]}>{l==="tg"?"Тоҷикӣ":l==="ru"?"Русский":"English"}</Text></Pressable>)}</View>
      <Text style={styles.sectionTitle}>{t.theme}</Text>
      <View style={styles.choiceRow}>{(["dark","light"] as Theme[]).map(v=><Pressable key={v} onPress={()=>setTheme(v)} style={[styles.choice,theme===v&&styles.choiceActive]}><Text style={[styles.choiceText,theme===v&&styles.choiceTextActive]}>{v==="dark"?t.dark:t.light}</Text></Pressable>)}</View>
      <View style={styles.settingRow}><View><Text style={styles.goalTitle}>{t.reminders}</Text><Text style={styles.smallMuted}>{t.on}</Text></View><Switch value={true} onValueChange={async v=>{if(v){const r=await Notifications.requestPermissionsAsync();if(!r.granted)Alert.alert("MyLife",t.notificationsDenied);}}} trackColor={{true:c.accent}}/></View>
      <Text style={styles.sectionTitle}>{t.archive}</Text>
      <Pressable style={styles.archiveToggle} onPress={()=>setShowArchived(!showArchived)}><Text style={styles.choiceText}>{showArchived?t.back:t.archive} ({archivedGoals.length})</Text><Text style={styles.actionText}>›</Text></Pressable>
      {showArchived?archivedGoals.map(g=><GoalCard key={g.id} goal={g}/>):null}
      <Text style={styles.footer}>MYLIFE  •  YOUR LIFE. YOUR GOALS.</Text>
    </ScrollView>
  );

  if (!loaded) return <SafeAreaView style={[styles.safe,{justifyContent:"center",alignItems:"center"}]}><Text style={styles.brand}>MYLIFE</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={theme==="dark"?"light-content":"dark-content"} backgroundColor={c.bg}/>
      <View style={{flex:1}}>
        {tab==="home"?<Home/>:tab==="calendar"?<Calendar/>:tab==="stats"?<Stats/>:<Settings/>}
      </View>
      <View style={styles.tabBar}>
        {(["home","calendar","stats","settings"] as const).map((v,i)=><Pressable key={v} onPress={()=>setTab(v)} style={styles.tabItem}>
          <Text style={[styles.tabIcon,tab===v&&styles.tabIconActive]}>{["⌂","▦","◔","⚙"][i]}</Text>
          <Text style={[styles.tabLabel,tab===v&&styles.tabLabelActive]}>{t[v]}</Text>
        </Pressable>)}
      </View>
      <Modal visible={modal} animationType="slide" transparent onRequestClose={()=>setModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS==="ios"?"padding":undefined} style={styles.modalShade}>
          <View style={styles.modalCard}>
            <View style={styles.modalHead}><Text style={styles.modalTitle}>{t.newGoal}</Text><Pressable onPress={()=>setModal(false)}><Text style={styles.close}>×</Text></Pressable></View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.inputLabel}>{t.title}</Text>
              <TextInput value={title} onChangeText={setTitle} placeholder={t.titleHint} placeholderTextColor={c.muted} style={styles.textInput}/>
              <Text style={styles.inputLabel}>{t.duration}</Text>
              <View style={styles.durationGrid}>{[7,14,21,30,45,60,90,100,180,365].map(n=><Pressable key={n} onPress={()=>{setDuration(n);setCustomDuration("");}} style={[styles.durationChip,duration===n&&!customDuration&&styles.chipActive]}><Text style={[styles.chipText,duration===n&&!customDuration&&styles.chipTextActive]}>{n}</Text></Pressable>)}</View>
              <TextInput value={customDuration} onChangeText={setCustomDuration} keyboardType="number-pad" placeholder={t.durationCustom} placeholderTextColor={c.muted} style={styles.textInput}/>
              <Text style={styles.inputLabel}>{t.reminder} (HH:MM)</Text>
              <TextInput value={reminder} onChangeText={setReminder} placeholder="20:00" placeholderTextColor={c.muted} style={styles.textInput} maxLength={5}/>
              <Text style={styles.inputLabel}>{t.repeat}</Text>
              {(["daily","weekly","custom"] as const).map(v=><Pressable key={v} onPress={()=>setRepeat(v)} style={[styles.repeatOption,repeat===v&&styles.repeatSelected]}><View style={[styles.radio,repeat===v&&styles.radioOn]}/><Text style={styles.choiceText}>{t[v]}</Text></Pressable>)}
              {repeat==="custom"?<><Text style={styles.inputLabel}>{t.chooseDays}</Text><View style={styles.choiceRow}>{DAYS.map(d=><Pressable key={d} onPress={()=>setWeekdays(old=>old.includes(d)?old.filter(x=>x!==d):[...old,d])} style={[styles.weekChip,weekdays.includes(d)&&styles.chipActive]}><Text style={[styles.chipText,weekdays.includes(d)&&styles.chipTextActive]}>{dayNames[lang][d]}</Text></Pressable>)}</View></>:null}
              <View style={styles.modalButtons}><Pressable onPress={()=>setModal(false)} style={styles.cancelButton}><Text style={styles.choiceText}>{t.cancel}</Text></Pressable><Pressable onPress={addGoal} style={styles.primaryButton}><Text style={styles.primaryText}>{t.save}</Text></Pressable></View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function makeStyles(c: typeof palette.dark) {
  return StyleSheet.create({
    safe:{flex:1,backgroundColor:c.bg}, page:{padding:20,paddingBottom:34},
    header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:22,marginTop:8},
    brand:{color:c.accent,fontSize:12,fontWeight:"900",letterSpacing:3,marginBottom:5},
    heading:{fontSize:30,fontWeight:"800",color:c.text}, muted:{color:c.muted,fontSize:13,marginTop:5},
    avatar:{width:42,height:42,borderRadius:15,backgroundColor:c.surface2,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:c.line},
    avatarText:{color:c.accent,fontWeight:"900",fontSize:17},
    hero:{backgroundColor:c.surface,borderRadius:24,padding:22,flexDirection:"row",alignItems:"center",marginBottom:25,borderWidth:1,borderColor:c.line},
    heroLabel:{fontSize:11,color:c.muted,fontWeight:"800",letterSpacing:1.5},heroNumber:{fontSize:43,color:c.text,fontWeight:"900",marginTop:5},
    heroTotal:{fontSize:22,color:c.muted,fontWeight:"600"},heroSub:{color:c.muted,fontSize:12},
    heroRing:{width:76,height:76,borderRadius:38,borderWidth:6,borderColor:c.accent,alignItems:"center",justifyContent:"center"},
    heroRingText:{fontSize:18,fontWeight:"900",color:c.text},
    sectionRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:14},
    sectionTitle:{color:c.text,fontSize:18,fontWeight:"800",marginTop:16,marginBottom:13},
    smallMuted:{color:c.muted,fontSize:11},goalCard:{backgroundColor:c.surface,borderRadius:20,padding:16,marginBottom:13,borderWidth:1,borderColor:c.line},
    cardTop:{flexDirection:"row",alignItems:"center",gap:12},goalIcon:{width:42,height:42,borderRadius:14,backgroundColor:c.surface2,alignItems:"center",justifyContent:"center"},
    goalIconText:{color:c.accent,fontSize:22},goalTitle:{color:c.text,fontSize:15,fontWeight:"800"},goalMeta:{color:c.muted,fontSize:11,marginTop:4},
    statusDot:{width:9,height:9,borderRadius:5},progressTrack:{height:6,backgroundColor:c.surface2,borderRadius:4,marginTop:16,overflow:"hidden"},
    progressFill:{height:6,backgroundColor:c.accent,borderRadius:4},cardBottom:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:12},
    doneButton:{backgroundColor:c.surface2,paddingHorizontal:14,paddingVertical:8,borderRadius:11},doneButtonActive:{backgroundColor:c.accent2},
    doneText:{color:c.text,fontSize:11,fontWeight:"800"},doneTextActive:{color:"#FFFFFF"},
    cardActions:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:14,paddingTop:11,borderTopWidth:1,borderTopColor:c.line},
    actionText:{color:c.accent,fontSize:11,fontWeight:"700"},emptyCard:{backgroundColor:c.surface,borderRadius:24,padding:28,alignItems:"center",borderWidth:1,borderColor:c.line,marginTop:5},
    emptyIcon:{fontSize:38,color:c.accent,marginBottom:10},emptyTitle:{fontSize:18,fontWeight:"800",color:c.text},emptySub:{color:c.muted,textAlign:"center",fontSize:12,marginTop:7,marginBottom:18},
    primaryButton:{backgroundColor:c.accent,paddingHorizontal:20,paddingVertical:13,borderRadius:13,alignItems:"center",justifyContent:"center"},
    primaryText:{color:"#FFFFFF",fontSize:13,fontWeight:"900"},addWide:{borderWidth:1,borderColor:c.accent,borderStyle:"dashed",padding:15,borderRadius:16,alignItems:"center",marginTop:4},
    addWideText:{color:c.accent,fontWeight:"800",fontSize:13},
    tabBar:{height:72,backgroundColor:c.surface,borderTopWidth:1,borderTopColor:c.line,flexDirection:"row",justifyContent:"space-around",alignItems:"center",paddingBottom:5},
    tabItem:{alignItems:"center",justifyContent:"center",minWidth:65},tabIcon:{fontSize:22,color:c.muted},tabIconActive:{color:c.accent},
    tabLabel:{fontSize:10,color:c.muted,marginTop:3,fontWeight:"600"},tabLabelActive:{color:c.accent,fontWeight:"900"},
    monthHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:16},
    monthArrow:{color:c.accent,fontSize:30,paddingHorizontal:15},monthTitle:{color:c.text,fontSize:17,fontWeight:"800"},
    calendarGrid:{flexDirection:"row",flexWrap:"wrap",marginBottom:18},weekday:{width:"14.2857%",textAlign:"center",color:c.muted,fontSize:10,fontWeight:"800",paddingVertical:10},
    dayCell:{width:"14.2857%",height:48,alignItems:"center",justifyContent:"center",borderRadius:12},daySelected:{backgroundColor:c.accent},
    dayNumber:{color:c.text,fontSize:13,fontWeight:"600"},dayNumberSelected:{color:"#FFFFFF"},dayDot:{width:5,height:5,borderRadius:3,marginTop:3},
    statsGrid:{flexDirection:"row",flexWrap:"wrap",gap:12},statCard:{width:"47%",backgroundColor:c.surface,borderRadius:18,padding:17,borderWidth:1,borderColor:c.line},
    statIcon:{fontSize:19,color:c.accent},statValue:{fontSize:28,fontWeight:"900",color:c.text,marginTop:8},statLabel:{fontSize:11,color:c.muted,marginTop:3},
    statGoal:{backgroundColor:c.surface,borderRadius:15,padding:15,marginBottom:9,flexDirection:"row",alignItems:"center",borderWidth:1,borderColor:c.line},
    statPercent:{color:c.accent,fontSize:18,fontWeight:"900"},choiceRow:{flexDirection:"row",gap:8,flexWrap:"wrap"},
    choice:{paddingVertical:11,paddingHorizontal:15,borderRadius:12,backgroundColor:c.surface,borderWidth:1,borderColor:c.line},
    choiceActive:{backgroundColor:c.accent,borderColor:c.accent},choiceText:{color:c.text,fontSize:12,fontWeight:"700"},
    choiceTextActive:{color:"#FFFFFF"},settingRow:{marginTop:24,backgroundColor:c.surface,borderRadius:16,padding:16,flexDirection:"row",justifyContent:"space-between",alignItems:"center",borderWidth:1,borderColor:c.line},
    archiveToggle:{padding:15,backgroundColor:c.surface,borderRadius:14,flexDirection:"row",justifyContent:"space-between"},
    footer:{textAlign:"center",color:c.muted,fontSize:9,letterSpacing:2,marginTop:35,marginBottom:10},
    modalShade:{flex:1,backgroundColor:"rgba(0,0,0,0.65)",justifyContent:"flex-end"},
    modalCard:{backgroundColor:c.bg,borderTopLeftRadius:28,borderTopRightRadius:28,padding:22,maxHeight:"92%"},
    modalHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:18},
    modalTitle:{fontSize:22,fontWeight:"900",color:c.text},close:{fontSize:30,color:c.muted},
    inputLabel:{fontSize:12,fontWeight:"800",color:c.text,marginTop:15,marginBottom:9},
    textInput:{backgroundColor:c.surface,borderWidth:1,borderColor:c.line,borderRadius:13,padding:14,color:c.text,fontSize:14},
    durationGrid:{flexDirection:"row",flexWrap:"wrap",gap:8},durationChip:{minWidth:48,paddingVertical:10,paddingHorizontal:12,backgroundColor:c.surface,borderRadius:10,alignItems:"center",borderWidth:1,borderColor:c.line},
    chipActive:{backgroundColor:c.accent,borderColor:c.accent},chipText:{color:c.text,fontSize:12,fontWeight:"800"},chipTextActive:{color:"#FFFFFF"},
    repeatOption:{flexDirection:"row",alignItems:"center",gap:10,padding:12,backgroundColor:c.surface,borderRadius:12,marginBottom:7,borderWidth:1,borderColor:c.line},
    repeatSelected:{borderColor:c.accent},radio:{width:16,height:16,borderRadius:8,borderWidth:2,borderColor:c.muted},radioOn:{borderColor:c.accent,backgroundColor:c.accent},
    weekChip:{paddingVertical:10,paddingHorizontal:11,backgroundColor:c.surface,borderRadius:10,borderWidth:1,borderColor:c.line},
    modalButtons:{flexDirection:"row",gap:10,justifyContent:"space-between",marginTop:22,marginBottom:18},
    cancelButton:{paddingHorizontal:20,paddingVertical:13,borderRadius:13,backgroundColor:c.surface,justifyContent:"center"}
  });
}
