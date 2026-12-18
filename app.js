(function () {
  "use strict";

  const STORAGE_KEYS = {
    sprint: "sprint-lab-records-v1",
    strength: "sprint-lab-strength-v1",
    health: "sprint-lab-health-v1",
    plan: "sprint-lab-plan-v1",
    sprintBenchmark: "sprint-lab-sprint-benchmark-v1",
    strengthMax: "sprint-lab-strength-max-v1"
  };
  const LAST_ARCHIVE_BACKUP_KEY = "sprint-lab-last-archive-backup-v1";
  const CLOUD_SESSION_KEY = "sprint-lab-cloud-session-v1";
  const CLOUD_META_KEY = "sprint-lab-cloud-meta-v1";
  const CLOUD_DIRTY_KEY = "sprint-lab-cloud-local-dirty-v1";
  const CLOUD_SCHEMA_VERSION = 15;
  const CLOUD_DEBOUNCE_MS = 900;
  const CLOUD_RETRY_MS = 15000;

  const rawCloudConfig = window.SPRINT_LAB_SUPABASE || {};
  const cloudConfig = {
    url: String(rawCloudConfig.url || "").trim().replace(/\/+$/, ""),
    publishableKey: String(rawCloudConfig.publishableKey || "").trim()
  };
  const cloudConfigured = (() => {
    if (!cloudConfig.url || !cloudConfig.publishableKey) {
      return false;
    }
    if (/secret|service[_-]?role/i.test(cloudConfig.publishableKey)) {
      return false;
    }
    try {
      return new URL(cloudConfig.url).protocol === "https:";
    } catch (error) {
      return false;
    }
  })();

  const $ = (id) => document.getElementById(id);

  const sprintForm = $("recordForm");
  const sprintId = $("recordId");
  const athleteInput = $("athlete");
  const dateInput = $("date");
  const distanceInput = $("distance");
  const timeInput = $("time");
  const windInput = $("wind");
  const reactionInput = $("reaction");
  const sessionInput = $("session");
  const timingInput = $("timing");
  const sprintFocus = $("sprintFocus");
  const sprintFocusPreview = $("sprintFocusPreview");
  const sprintRecordModeField = $("sprintRecordModeField");
  const sprintRecordMode = $("sprintRecordMode");
  const sprintSingleResultFields = $("sprintSingleResultFields");
  const sprintConditionFields = $("sprintConditionFields");
  const sprintIntervalFields = $("sprintIntervalFields");
  const sprintIntervalRows = $("sprintIntervalRows");
  const sprintIntervalAnalysisPanel = $("sprintIntervalAnalysis");
  const sprintIntensityMode = $("sprintIntensityMode");
  const sprintIntensityModeRow = $("sprintIntensityModeRow");
  const sprintManualIntensityField = $("sprintManualIntensityField");
  const sprintManualIntensity = $("sprintManualIntensity");
  const rpeInput = $("rpe");
  const rpeValue = $("rpeValue");
  const sprintNotes = $("notes");
  const calcSpeed = $("calcSpeed");
  const calcSprintIntensity = $("calcSprintIntensity");
  const calcSprintIntensityNote = $("calcSprintIntensityNote");
  const sprintIntervalSystem = $("sprintIntervalSystem");
  const sprintIntervalRecovery = $("sprintIntervalRecovery");
  const sprintIntervalReps = $("sprintIntervalReps");
  const sprintIntervalGroups = $("sprintIntervalGroups");
  const sprintIntervalVolume = $("sprintIntervalVolume");
  const sprintIntervalIntensity = $("sprintIntervalIntensity");
  const sprintIntervalBigRest = $("sprintIntervalBigRest");
  const sprintIntervalDensity = $("sprintIntervalDensity");
  const sprintIntervalOverall = $("sprintIntervalOverall");
  const sprintIntervalAdvice = $("sprintIntervalAdvice");
  const sprintEnergyStack = $("sprintEnergyStack");
  const sprintEnergyBreakdown = $("sprintEnergyBreakdown");
  const sprintStimulusBreakdown = $("sprintStimulusBreakdown");
  const formTitle = $("formTitle");
  const submitLabel = $("submitLabel");
  const cancelSprintEditBtn = $("cancelEditBtn");
  const recordsBody = $("recordsBody");
  const mobileRecords = $("mobileRecords");
  const sprintEmpty = $("emptyState");
  const sprintFilteredEmpty = $("filteredEmpty");
  const searchInput = $("searchInput");
  const distanceFilter = $("distanceFilter");
  const sprintFocusFilter = $("sprintFocusFilter");
  const sortSelect = $("sortSelect");
  const chartAthlete = $("chartAthlete");
  const sprintChartFocus = $("sprintChartFocus");
  const sprintRaceAnchor = $("sprintRaceAnchor");
  const sprintRaceProfiles = $("sprintRaceProfiles");
  const sprintTrainingTargets = $("sprintTrainingTargets");
  const sprintRaceModelNote = $("sprintRaceModelNote");
  const trendChart = $("trendChart");
  const chartEmpty = $("chartEmpty");
  const athletePickerMenu = $("athletePickerMenu");

  const strengthForm = $("strengthForm");
  const strengthId = $("strengthId");
  const strengthAthlete = $("strengthAthlete");
  const strengthDate = $("strengthDate");
  const strengthExercise = $("strengthExercise");
  const customExerciseField = $("customExerciseField");
  const customExercise = $("customExercise");
  const strengthSetMode = $("strengthSetMode");
  const strengthSingleFields = $("strengthSingleFields");
  const strengthAscendingFields = $("strengthAscendingFields");
  const strengthSetRows = $("strengthSetRows");
  const strengthLoad = $("strengthLoad");
  const strengthSets = $("strengthSets");
  const strengthReps = $("strengthReps");
  const strengthSession = $("strengthSession");
  const strengthRpe = $("strengthRpe");
  const strengthRpeValue = $("strengthRpeValue");
  const strengthIntensityMode = $("strengthIntensityMode");
  const strengthIntensityModeRow = $("strengthIntensityModeRow");
  const strengthManualIntensityField = $("strengthManualIntensityField");
  const strengthManualIntensity = $("strengthManualIntensity");
  const strengthNotes = $("strengthNotes");
  const calcOneRm = $("calcOneRm");
  const calcVolume = $("calcVolume");
  const calcStrengthIntensity = $("calcStrengthIntensity");
  const calcStrengthIntensityNote = $("calcStrengthIntensityNote");
  const strengthFormTitle = $("strengthFormTitle");
  const strengthSubmitLabel = $("strengthSubmitLabel");
  const cancelStrengthEditBtn = $("cancelStrengthEditBtn");
  const strengthSearch = $("strengthSearch");
  const strengthExerciseFilter = $("strengthExerciseFilter");
  const strengthSort = $("strengthSort");
  const strengthBody = $("strengthBody");
  const strengthMobile = $("strengthMobile");
  const strengthEmpty = $("strengthEmpty");
  const strengthFilteredEmpty = $("strengthFilteredEmpty");
  const strengthChartAthlete = $("strengthChartAthlete");
  const strengthChartExercise = $("strengthChartExercise");
  const strengthChart = $("strengthChart");
  const strengthChartEmpty = $("strengthChartEmpty");
  const strengthPersonalMax = $("strengthPersonalMax");
  const strengthPersonalMaxContext = $("strengthPersonalMaxContext");
  const strengthIntensityTargets = $("strengthIntensityTargets");

  const healthForm = $("healthForm");
  const healthId = $("healthId");
  const healthAthlete = $("healthAthlete");
  const healthDate = $("healthDate");
  const morningHr = $("morningHr");
  const restingHr = $("restingHr");
  const sleepHours = $("sleepHours");
  const sleepOnset = $("sleepOnset");
  const sleepWake = $("sleepWake");
  const deepSleep = $("deepSleep");
  const lightSleep = $("lightSleep");
  const remSleep = $("remSleep");
  const awakeSleep = $("awakeSleep");
  const sleepRespiratoryRateMin = $("sleepRespiratoryRateMin");
  const sleepRespiratoryRateMax = $("sleepRespiratoryRateMax");
  const sleepHeartRateMin = $("sleepHeartRateMin");
  const sleepHeartRateMax = $("sleepHeartRateMax");
  const sleepQuality = $("sleepQuality");
  const fatigue = $("fatigue");
  const soreness = $("soreness");
  const stress = $("stress");
  const mood = $("mood");
  const bodyWeight = $("bodyWeight");
  const healthNotes = $("healthNotes");
  const healthFormTitle = $("healthFormTitle");
  const healthSubmitLabel = $("healthSubmitLabel");
  const cancelHealthEditBtn = $("cancelHealthEditBtn");
  const readinessPreview = $("readinessPreview");
  const previewScore = $("previewScore");
  const previewStatus = $("previewStatus");
  const previewMessage = $("previewMessage");
  const previewBar = $("previewBar");
  const healthDashboard = $("healthDashboard");
  const readinessGauge = $("readinessGauge");
  const latestReadiness = $("latestReadiness");
  const readinessStatus = $("readinessStatus");
  const readinessAdvice = $("readinessAdvice");
  const latestHealthDate = $("latestHealthDate");
  const latestHealthAthlete = $("latestHealthAthlete");
  const healthMetricAvg = $("healthMetricAvg");
  const healthMetricAvgNote = $("healthMetricAvgNote");
  const healthMetricHr = $("healthMetricHr");
  const healthMetricHrNote = $("healthMetricHrNote");
  const healthMetricSleep = $("healthMetricSleep");
  const healthMetricSleepNote = $("healthMetricSleepNote");
  const healthMetricVariability = $("healthMetricVariability");
  const healthMetricVariabilityNote = $("healthMetricVariabilityNote");
  const healthChartAthlete = $("healthChartAthlete");
  const healthChart = $("healthChart");
  const healthChartNote = $("healthChartNote");
  const healthSearch = $("healthSearch");
  const healthAthleteFilter = $("healthAthleteFilter");
  const healthSort = $("healthSort");
  const healthBody = $("healthBody");
  const healthMobile = $("healthMobile");
  const healthEmpty = $("healthEmpty");
  const healthFilteredEmpty = $("healthFilteredEmpty");

  const planForm = $("planForm");
  const planId = $("planId");
  const planAthlete = $("planAthlete");
  const planDate = $("planDate");
  const planType = $("planType");
  const planStatus = $("planStatus");
  const planTitle = $("planTitle");
  const planPurpose = $("planPurpose");
  const planContent = $("planContent");
  const planIntensityBasis = $("planIntensityBasis");
  const planIntensity = $("planIntensity");
  const planIntensityUnit = $("planIntensityUnit");
  const planNotes = $("planNotes");
  const planFormTitle = $("planFormTitle");
  const planSubmitLabel = $("planSubmitLabel");
  const cancelPlanEditBtn = $("cancelPlanEditBtn");
  const planSearch = $("planSearch");
  const planTypeFilter = $("planTypeFilter");
  const planStatusFilter = $("planStatusFilter");
  const planSort = $("planSort");
  const planBody = $("planBody");
  const planMobile = $("planMobile");
  const planEmpty = $("planEmpty");
  const planFilteredEmpty = $("planFilteredEmpty");
  const calcPlanIntensity = $("calcPlanIntensity");
  const calcPlanIntensityNote = $("calcPlanIntensityNote");

  const summaryAthleteFilter = $("summaryAthleteFilter");
  const summaryMonth = $("summaryMonth");
  const summaryDate = $("summaryDate");
  const summaryCalendar = $("summaryCalendar");
  const summarySelectedDate = $("summarySelectedDate");
  const summaryDayState = $("summaryDayState");
  const dailyLoadTitle = $("dailyLoadTitle");
  const dailyLoadValue = $("dailyLoadValue");
  const dailyLoadLabel = $("dailyLoadLabel");
  const dailyLoadBar = $("dailyLoadBar");
  const dailyReadinessValue = $("dailyReadinessValue");
  const dailyReadinessLabel = $("dailyReadinessLabel");
  const dailySprintMetric = $("dailySprintMetric");
  const dailyStrengthMetric = $("dailyStrengthMetric");
  const dailyRpeMetric = $("dailyRpeMetric");
  const dailyLoadNote = $("dailyLoadNote");
  const dailyPlanList = $("dailyPlanList");
  const dailyTrainingList = $("dailyTrainingList");
  const dailyHealthList = $("dailyHealthList");
  const dailyAdviceTitle = $("dailyAdviceTitle");
  const dailyAdviceText = $("dailyAdviceText");

  const sprintBaselineForm = $("sprintBaselineForm");
  const sprintBaselineId = $("sprintBaselineId");
  const sprintBaselineAthlete = $("sprintBaselineAthlete");
  const sprintBaselineDate = $("sprintBaselineDate");
  const sprintBaselineDistance = $("sprintBaselineDistance");
  const sprintBaselineTime = $("sprintBaselineTime");
  const sprintBaselineSource = $("sprintBaselineSource");
  const sprintBaselineNotes = $("sprintBaselineNotes");
  const sprintBaselineSubmit = $("sprintBaselineSubmit");
  const cancelSprintBaselineEdit = $("cancelSprintBaselineEdit");
  const sprintBaselineList = $("sprintBaselineList");

  const strengthBaselineForm = $("strengthBaselineForm");
  const strengthBaselineId = $("strengthBaselineId");
  const strengthBaselineAthlete = $("strengthBaselineAthlete");
  const strengthBaselineDate = $("strengthBaselineDate");
  const strengthBaselineExercise = $("strengthBaselineExercise");
  const strengthBaselineCustomField = $("strengthBaselineCustomField");
  const strengthBaselineCustomExercise = $("strengthBaselineCustomExercise");
  const strengthBaselineLoad = $("strengthBaselineLoad");
  const strengthBaselineReps = $("strengthBaselineReps");
  const strengthBaselineE1rm = $("strengthBaselineE1rm");
  const strengthBaselineNotes = $("strengthBaselineNotes");
  const strengthBaselineSubmit = $("strengthBaselineSubmit");
  const cancelStrengthBaselineEdit = $("cancelStrengthBaselineEdit");
  const strengthBaselineList = $("strengthBaselineList");
  const archiveTotalCount = $("archiveTotalCount");
  const archiveSprintCount = $("archiveSprintCount");
  const archiveStrengthCount = $("archiveStrengthCount");
  const archiveHealthCount = $("archiveHealthCount");
  const archivePlanCount = $("archivePlanCount");
  const archiveBaselineCount = $("archiveBaselineCount");
  const archiveLastBackup = $("archiveLastBackup");
  const toast = $("toast");
  const importFile = $("importFile");
  const syncAccountBtn = $("syncAccountBtn");
  const syncStatusDot = $("syncStatusDot");
  const syncStatusText = $("syncStatusText");
  const cloudDialog = $("cloudDialog");
  const cloudLoggedOut = $("cloudLoggedOut");
  const cloudLoggedIn = $("cloudLoggedIn");
  const cloudAuthForm = $("cloudAuthForm");
  const cloudEmail = $("cloudEmail");
  const cloudPassword = $("cloudPassword");
  const cloudAuthMessage = $("cloudAuthMessage");
  const cloudSignInBtn = $("cloudSignInBtn");
  const cloudSignUpBtn = $("cloudSignUpBtn");
  const cloudAccountEmail = $("cloudAccountEmail");
  const cloudSyncDetail = $("cloudSyncDetail");
  const cloudSyncStatus = $("cloudSyncStatus");
  const cloudLastSync = $("cloudLastSync");
  const cloudSyncNowBtn = $("cloudSyncNowBtn");
  const cloudSignOutBtn = $("cloudSignOutBtn");
  const cloudAccountMessage = $("cloudAccountMessage");
  const cloudConflictPanel = $("cloudConflictPanel");
  const cloudConflictText = $("cloudConflictText");
  const cloudUseCloudBtn = $("cloudUseCloudBtn");
  const cloudUseLocalBtn = $("cloudUseLocalBtn");

  let sprintRecords = loadCollection(STORAGE_KEYS.sprint, isValidSprint);
  let strengthRecords = loadCollection(STORAGE_KEYS.strength, isValidStrength);
  let healthRecords = loadCollection(STORAGE_KEYS.health, isValidHealth);
  let planRecords = loadCollection(STORAGE_KEYS.plan, isValidPlan);
  let sprintBenchmarks = loadCollection(STORAGE_KEYS.sprintBenchmark, isValidSprintBenchmark);
  let strengthMaxRecords = loadCollection(STORAGE_KEYS.strengthMax, isValidStrengthMax);
  let cloudSession = readCloudSession();
  let cloudState = cloudConfigured && cloudSession ? "idle" : "local";
  let cloudSyncTimer = null;
  let cloudRetryTimer = null;
  let cloudSyncPromise = null;
  let cloudSyncQueuedOptions = null;
  let cloudRefreshPromise = null;
  let cloudAuthBusy = false;
  let cloudSignOutBusy = false;
  let pendingCloudConflict = null;
  let localChangeCounter = 0;
  let activeModule = "sprint";
  let toastTimer;
  let sprintCalculationTimer;
  let activeAthletePickerInput = null;
  let athletePickerActiveIndex = -1;
  let athletePickerOptions = [];

  const sprintDemo = [
    { athlete: "陈奕辰", date: offsetDate(-26), distance: 60, time: 7.61, wind: 0.8, reaction: 0.168, session: "训练", timing: "电子计时", rpe: 6, notes: "起跑节奏稳定" },
    { athlete: "陈奕辰", date: offsetDate(-19), distance: 60, time: 7.54, wind: 1.2, reaction: 0.159, session: "训练", timing: "电子计时", rpe: 7, notes: "前 30 米加速更顺" },
    { athlete: "陈奕辰", date: offsetDate(-11), distance: 60, time: 7.48, wind: 0.4, reaction: 0.151, session: "测验", timing: "电子计时", rpe: 8, notes: "后程保持不错" },
    { athlete: "陈奕辰", date: offsetDate(-3), distance: 60, time: 7.42, wind: 1.6, reaction: 0.145, session: "比赛", timing: "电子计时", rpe: 9, notes: "刷新个人最好成绩" },
    { athlete: "林晓", date: offsetDate(-24), distance: 100, time: 12.88, wind: 0.2, reaction: 0.172, session: "训练", timing: "电子计时", rpe: 7, notes: "出弯衔接需要加强" },
    { athlete: "林晓", date: offsetDate(-17), distance: 100, time: 12.72, wind: 1.1, reaction: 0.164, session: "测验", timing: "电子计时", rpe: 8, notes: "" },
    { athlete: "林晓", date: offsetDate(-6), distance: 100, time: 12.65, wind: 0.6, reaction: 0.158, session: "测验", timing: "电子计时", rpe: 8, notes: "最高速度保持更久" },
    { athlete: "周野", date: offsetDate(-13), distance: 30, time: 3.94, wind: 0, reaction: 0.181, session: "训练", timing: "手计时", rpe: 6, notes: "起动测试" },
    { athlete: "周野", date: offsetDate(-5), distance: 30, time: 3.86, wind: 0, reaction: 0.176, session: "测验", timing: "手计时", rpe: 7, notes: "第一步更有力" },
    { athlete: "周野", date: offsetDate(-5), distance: 100, time: 11.96, wind: 0.5, reaction: 0.166, session: "测验", timing: "手计时", rpe: 8, notes: "60 米后步频下降" },
    {
      athlete: "林晓",
      date: offsetDate(-4),
      sprintRecordMode: "interval",
      intervalEntries: [
        { distance: 120, time: 15.3, rest: 90, intensityMode: "manual", intensityPercent: 97, intensitySource: "手动标记", intensityDetail: "手动标记强度" },
        { distance: 120, time: 15.6, rest: 90, intensityMode: "manual", intensityPercent: 95, intensitySource: "手动标记", intensityDetail: "手动标记强度" },
        { distance: 120, time: 15.9, rest: 0, intensityMode: "manual", intensityPercent: 93, intensitySource: "手动标记", intensityDetail: "手动标记强度" }
      ],
      distance: 120,
      time: 15.3,
      wind: null,
      reaction: null,
      session: "训练",
      timing: "电子计时",
      sprintFocus: "endurance",
      rpe: 8,
      intensityMode: "auto",
      manualIntensity: null,
      intensityPercent: 95,
      intensitySource: "组次平均",
      intensityDetail: "3 组速度耐力课",
      notes: "后两组保持能力下降"
    }
  ];

  const strengthDemo = [
    { athlete: "陈奕辰", date: offsetDate(-24), exercise: "深蹲", load: 80, sets: 4, reps: 5, rpe: 6, session: "基础力量", notes: "动作稳定" },
    { athlete: "陈奕辰", date: offsetDate(-17), exercise: "深蹲", load: 87.5, sets: 4, reps: 4, rpe: 7, session: "最大力量", notes: "" },
    { athlete: "陈奕辰", date: offsetDate(-10), exercise: "深蹲", load: 92.5, sets: 3, reps: 3, rpe: 8, session: "最大力量", notes: "最后一次略粘滞" },
    { athlete: "陈奕辰", date: offsetDate(-2), exercise: "深蹲", load: 97.5, sets: 3, reps: 2, rpe: 8, session: "力量测试", notes: "动作速度良好" },
    { athlete: "陈奕辰", date: offsetDate(-16), exercise: "硬拉", load: 110, sets: 3, reps: 4, rpe: 7, session: "基础力量", notes: "" },
    { athlete: "陈奕辰", date: offsetDate(-3), exercise: "硬拉", load: 122.5, sets: 3, reps: 3, rpe: 8, session: "最大力量", notes: "锁定有力" },
    { athlete: "林晓", date: offsetDate(-21), exercise: "深蹲", load: 65, sets: 4, reps: 6, rpe: 6, session: "基础力量", notes: "" },
    { athlete: "林晓", date: offsetDate(-13), exercise: "深蹲", load: 72.5, sets: 3, reps: 5, rpe: 7, session: "最大力量", notes: "膝轨迹更稳定" },
    { athlete: "林晓", date: offsetDate(-5), exercise: "深蹲", load: 77.5, sets: 3, reps: 3, rpe: 8, session: "力量测试", notes: "" },
    { athlete: "周野", date: offsetDate(-11), exercise: "高翻", load: 65, sets: 5, reps: 3, rpe: 7, session: "速度力量", notes: "杠铃速度好" },
    { athlete: "周野", date: offsetDate(-4), exercise: "高翻", load: 70, sets: 5, reps: 2, rpe: 8, session: "速度力量", notes: "" },
    { athlete: "周野", date: offsetDate(-4), exercise: "卧推", load: 72.5, sets: 4, reps: 4, rpe: 7, session: "基础力量", notes: "" },
    {
      athlete: "陈奕辰",
      date: offsetDate(-7),
      exercise: "深蹲",
      setMode: "ascending",
      setEntries: [
        { load: 70, reps: 5 },
        { load: 85, reps: 3 },
        { load: 100, reps: 1 }
      ],
      load: 100,
      sets: 3,
      reps: 1,
      rpe: 8,
      session: "最大力量",
      notes: "递增组，最后一组动作速度稳定"
    }
  ];

  const healthDemo = [
    { athlete: "陈奕辰", date: offsetDate(-12), morningHr: 55, sleepHours: 6.4, sleepQuality: 3, fatigue: 3, soreness: 2, stress: 2, mood: 3, bodyWeight: 66.2, notes: "睡眠偏短" },
    { athlete: "陈奕辰", date: offsetDate(-10), morningHr: 53, sleepHours: 7.8, sleepQuality: 4, fatigue: 2, soreness: 2, stress: 2, mood: 4, bodyWeight: 66.1, notes: "" },
    { athlete: "陈奕辰", date: offsetDate(-8), morningHr: 54, sleepHours: 7.2, sleepQuality: 4, fatigue: 2, soreness: 3, stress: 2, mood: 4, bodyWeight: 66.1, notes: "腿部轻微酸痛" },
    { athlete: "陈奕辰", date: offsetDate(-6), morningHr: 58, sleepHours: 6.1, sleepQuality: 3, fatigue: 3, soreness: 3, stress: 3, mood: 3, bodyWeight: 66, notes: "训练后恢复较慢" },
    { athlete: "陈奕辰", date: offsetDate(-4), morningHr: 57, sleepHours: 6.8, sleepQuality: 3, fatigue: 3, soreness: 2, stress: 3, mood: 3, bodyWeight: 65.9, notes: "" },
    { athlete: "陈奕辰", date: offsetDate(-2), morningHr: 53, sleepHours: 8, sleepQuality: 5, fatigue: 1, soreness: 2, stress: 1, mood: 5, bodyWeight: 66, notes: "精神状态明显回升" },
    { athlete: "陈奕辰", date: offsetDate(-1), morningHr: 52, sleepHours: 8.3, sleepQuality: 5, fatigue: 1, soreness: 1, stress: 1, mood: 5, bodyWeight: 66, notes: "准备进入高质量训练" },
    { athlete: "林晓", date: offsetDate(-11), morningHr: 61, sleepHours: 6.5, sleepQuality: 3, fatigue: 3, soreness: 3, stress: 3, mood: 3, bodyWeight: 55.7, notes: "" },
    { athlete: "林晓", date: offsetDate(-8), morningHr: 60, sleepHours: 7.1, sleepQuality: 4, fatigue: 2, soreness: 2, stress: 2, mood: 4, bodyWeight: 55.6, notes: "" },
    { athlete: "林晓", date: offsetDate(-5), morningHr: 62, sleepHours: 6.2, sleepQuality: 2, fatigue: 4, soreness: 3, stress: 3, mood: 2, bodyWeight: 55.5, notes: "课程压力较大" },
    { athlete: "林晓", date: offsetDate(-3), morningHr: 59, sleepHours: 7.6, sleepQuality: 4, fatigue: 2, soreness: 2, stress: 2, mood: 4, bodyWeight: 55.6, notes: "" },
    { athlete: "林晓", date: offsetDate(-1), morningHr: 58, sleepHours: 8, sleepQuality: 5, fatigue: 1, soreness: 1, stress: 1, mood: 5, bodyWeight: 55.7, notes: "恢复良好" },
    { athlete: "周野", date: offsetDate(-9), morningHr: 57, sleepHours: 7, sleepQuality: 4, fatigue: 2, soreness: 2, stress: 2, mood: 4, bodyWeight: 74.2, notes: "" },
    { athlete: "周野", date: offsetDate(-6), morningHr: 60, sleepHours: 6.4, sleepQuality: 3, fatigue: 3, soreness: 3, stress: 2, mood: 3, bodyWeight: 74.1, notes: "" },
    { athlete: "周野", date: offsetDate(-3), morningHr: 56, sleepHours: 7.8, sleepQuality: 4, fatigue: 2, soreness: 2, stress: 2, mood: 4, bodyWeight: 74, notes: "" },
    { athlete: "周野", date: offsetDate(-1), morningHr: 55, sleepHours: 8.1, sleepQuality: 5, fatigue: 1, soreness: 1, stress: 1, mood: 4, bodyWeight: 74, notes: "" }
  ];

  const planDemo = [
    {
      athlete: "陈奕辰",
      date: offsetDate(1),
      type: "短跑",
      status: "待执行",
      title: "起跑与最大速度",
      purpose: "提高起跑加速和最大速度保持能力，巩固前 30 米技术。",
      content: "热身与加速跑后，30 米 × 6 组，组间充分恢复；最后 2 组按高质量完成。",
      intensityBasis: "个人最佳百分比",
      intensity: 96,
      notes: "根据当天晨脉与腿部状态决定是否减少 1 组"
    },
    {
      athlete: "陈奕辰",
      date: offsetDate(3),
      type: "力量",
      status: "待执行",
      title: "下肢最大力量",
      purpose: "维持下肢最大力量基础，为短跑力量输出提供支撑。",
      content: "深蹲 4 × 4，硬拉 3 × 3，加入核心稳定练习。",
      intensityBasis: "1RM百分比",
      intensity: 85,
      notes: "动作速度变慢时停止加重量"
    },
    {
      athlete: "林晓",
      date: offsetDate(2),
      type: "综合",
      status: "待执行",
      title: "速度耐力与辅助力量",
      purpose: "提升高速保持能力和速度耐力，同时补强单腿稳定性。",
      content: "120 米 × 4 组；随后进行单腿力量与躯干稳定训练。",
      intensityBasis: "RPE",
      intensity: 8,
      notes: ""
    },
    {
      athlete: "周野",
      date: offsetDate(-1),
      type: "恢复",
      status: "已完成",
      title: "主动恢复",
      purpose: "降低神经肌肉紧张，促进疲劳恢复，为下一次高质量训练做准备。",
      content: "轻松慢跑、活动度训练和泡沫轴放松，不做高强度冲刺。",
      intensityBasis: "主观标记",
      intensity: 3,
      notes: "睡眠和腿部疲劳恢复正常"
    }
  ];

  function offsetDate(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return localDateString(date);
  }

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function loadCollection(key, validator) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(saved) ? saved.filter(validator) : [];
    } catch (error) {
      return [];
    }
  }

  function saveCollection(key, records) {
    try {
      localStorage.setItem(key, JSON.stringify(records));
      noteLocalArchiveChange();
      return true;
    } catch (error) {
      showToast("保存失败，浏览器存储空间可能已满", true);
      return false;
    }
  }

  function noteLocalArchiveChange() {
    localChangeCounter += 1;
    try {
      localStorage.setItem(CLOUD_DIRTY_KEY, "1");
    } catch (error) {
      // Local storage errors are already surfaced by saveCollection.
    }
    if (!cloudConfigured || !cloudSession) {
      return;
    }
    if (cloudState !== "conflict") {
      cloudState = navigator.onLine === false ? "offline" : "pending";
      updateCloudUI();
    }
    scheduleCloudSync();
  }

  function readCloudSession() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY) || "null");
      if (!parsed ||
        typeof parsed.access_token !== "string" ||
        typeof parsed.refresh_token !== "string" ||
        !parsed.user ||
        typeof parsed.user.id !== "string" ||
        !parsed.user.id) {
        return null;
      }
      return {
        access_token: parsed.access_token,
        refresh_token: parsed.refresh_token,
        expires_at: Number(parsed.expires_at) || 0,
        user: {
          id: parsed.user.id,
          email: String(parsed.user.email || "")
        }
      };
    } catch (error) {
      return null;
    }
  }

  function writeCloudSession(session) {
    try {
      if (session) {
        localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(CLOUD_SESSION_KEY);
      }
    } catch (error) {
      // The current browser session can still stay signed in until refresh.
    }
  }

  function adoptCloudSession(auth, fallbackUser) {
    if (!auth ||
      typeof auth.access_token !== "string" ||
      typeof auth.refresh_token !== "string") {
      const error = new Error("登录响应不完整，请稍后重试");
      error.code = "invalid_session";
      throw error;
    }
    const user = auth.user || fallbackUser || cloudSession?.user;
    if (!user || !user.id) {
      const error = new Error("无法读取账户信息，请重新登录");
      error.code = "invalid_user";
      throw error;
    }
    const expiresIn = Number(auth.expires_in) || 3600;
    cloudSession = {
      access_token: auth.access_token,
      refresh_token: auth.refresh_token,
      expires_at: Number(auth.expires_at) || (Math.floor(Date.now() / 1000) + expiresIn),
      user: {
        id: String(user.id),
        email: String(user.email || fallbackUser?.email || "")
      }
    };
    writeCloudSession(cloudSession);
  }

  function clearCloudSession(expired) {
    cloudSession = null;
    pendingCloudConflict = null;
    cloudState = "local";
    clearTimeout(cloudSyncTimer);
    clearTimeout(cloudRetryTimer);
    cloudSyncTimer = null;
    cloudRetryTimer = null;
    cloudSyncQueuedOptions = null;
    writeCloudSession(null);
    if (cloudConflictPanel) {
      cloudConflictPanel.hidden = true;
    }
    if (expired) {
      setCloudMessage(cloudAuthMessage, "登录已过期，请重新登录。本机数据没有丢失。", "error");
    }
    updateCloudUI();
  }

  function isLocalArchiveDirty() {
    try {
      return localStorage.getItem(CLOUD_DIRTY_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function markLocalArchiveClean() {
    try {
      localStorage.removeItem(CLOUD_DIRTY_KEY);
    } catch (error) {
      // Ignore storage access issues.
    }
  }

  function readCloudMetaStore() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CLOUD_META_KEY) || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function getCloudMeta(userId) {
    const stored = readCloudMetaStore()[userId];
    return {
      exists: Boolean(stored && typeof stored === "object"),
      lastSyncedRevision: Number(stored?.lastSyncedRevision) || 0,
      lastSyncedAt: typeof stored?.lastSyncedAt === "string" ? stored.lastSyncedAt : ""
    };
  }

  function setCloudMeta(userId, patch) {
    const store = readCloudMetaStore();
    const previous = store[userId] && typeof store[userId] === "object" ? store[userId] : {};
    store[userId] = {
      ...previous,
      ...patch
    };
    try {
      localStorage.setItem(CLOUD_META_KEY, JSON.stringify(store));
    } catch (error) {
      // Sync can continue in this page even if metadata cannot be persisted.
    }
  }

  function getLocalArchivePayload() {
    return {
      sprint: sprintRecords,
      strength: strengthRecords,
      health: healthRecords,
      plans: planRecords,
      sprintBenchmarks,
      strengthMaxRecords
    };
  }

  function cloneArchivePayload(payload) {
    return JSON.parse(JSON.stringify(payload));
  }

  function normalizeCloudArchivePayload(rawPayload) {
    const source = rawPayload &&
      typeof rawPayload === "object" &&
      !Array.isArray(rawPayload)
      ? rawPayload
      : {};
    return {
      sprint: normalizeImported(source.sprint, isValidSprint),
      strength: normalizeImported(source.strength, isValidStrength),
      health: normalizeImported(source.health, isValidHealth),
      plans: normalizeImported(source.plans || source.plan, isValidPlan),
      sprintBenchmarks: normalizeImported(source.sprintBenchmarks, isValidSprintBenchmark),
      strengthMaxRecords: normalizeImported(source.strengthMaxRecords, isValidStrengthMax)
    };
  }

  function archivePayloadTotal(payload) {
    return payload.sprint.length +
      payload.strength.length +
      payload.health.length +
      payload.plans.length +
      payload.sprintBenchmarks.length +
      payload.strengthMaxRecords.length;
  }

  function canonicalJson(value) {
    if (Array.isArray(value)) {
      return `[${value.map(canonicalJson).join(",")}]`;
    }
    if (value && typeof value === "object") {
      return `{${Object.keys(value)
        .sort()
        .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
        .join(",")}}`;
    }
    return JSON.stringify(value);
  }

  function archivePayloadSignature(payload) {
    return canonicalJson(payload);
  }

  function writeArchivePayloadToLocalStorage(payload) {
    const pairs = [
      [STORAGE_KEYS.sprint, payload.sprint],
      [STORAGE_KEYS.strength, payload.strength],
      [STORAGE_KEYS.health, payload.health],
      [STORAGE_KEYS.plan, payload.plans],
      [STORAGE_KEYS.sprintBenchmark, payload.sprintBenchmarks],
      [STORAGE_KEYS.strengthMax, payload.strengthMaxRecords]
    ];
    pairs.forEach(([key, records]) => {
      localStorage.setItem(key, JSON.stringify(records));
    });
  }

  function applyCloudArchivePayload(payload) {
    const normalized = normalizeCloudArchivePayload(payload);
    writeArchivePayloadToLocalStorage(normalized);
    sprintRecords = normalized.sprint;
    strengthRecords = normalized.strength;
    healthRecords = normalized.health;
    planRecords = normalized.plans;
    sprintBenchmarks = normalized.sprintBenchmarks;
    strengthMaxRecords = normalized.strengthMaxRecords;
    renderAll();
  }

  function reloadLocalArchiveFromStorage() {
    sprintRecords = loadCollection(STORAGE_KEYS.sprint, isValidSprint);
    strengthRecords = loadCollection(STORAGE_KEYS.strength, isValidStrength);
    healthRecords = loadCollection(STORAGE_KEYS.health, isValidHealth);
    planRecords = loadCollection(STORAGE_KEYS.plan, isValidPlan);
    sprintBenchmarks = loadCollection(STORAGE_KEYS.sprintBenchmark, isValidSprintBenchmark);
    strengthMaxRecords = loadCollection(STORAGE_KEYS.strengthMax, isValidStrengthMax);
    renderAll();
  }

  function createNetworkCloudError(cause) {
    const error = new Error("网络连接失败");
    error.isNetwork = true;
    error.status = 0;
    error.cause = cause;
    return error;
  }

  async function rawCloudRequest(path, options = {}) {
    if (!cloudConfigured) {
      const error = new Error("尚未配置云端同步");
      error.code = "cloud_not_configured";
      throw error;
    }
    const {
      method = "GET",
      body,
      token,
      headers = {}
    } = options;
    const requestHeaders = {
      apikey: cloudConfig.publishableKey,
      ...headers
    };
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
    const requestOptions = {
      method,
      headers: requestHeaders,
      cache: "no-store"
    };
    if (typeof body !== "undefined") {
      requestHeaders["Content-Type"] = requestHeaders["Content-Type"] || "application/json";
      requestOptions.body = JSON.stringify(body);
    }

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    let timeoutId = null;
    if (controller) {
      requestOptions.signal = controller.signal;
      timeoutId = window.setTimeout(() => controller.abort(), 15000);
    }

    let response;
    try {
      response = await fetch(`${cloudConfig.url}${path}`, requestOptions);
    } catch (error) {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      throw createNetworkCloudError(error);
    }
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }

    let text = "";
    try {
      text = await response.text();
    } catch (error) {
      throw createNetworkCloudError(error);
    }
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (error) {
        data = null;
      }
    }
    if (!response.ok) {
      const message = data?.error_description ||
        data?.msg ||
        data?.message ||
        data?.hint ||
        `请求失败（${response.status}）`;
      const error = new Error(message);
      error.status = response.status;
      error.code = data?.error_code || data?.code || data?.error || "";
      error.details = data;
      throw error;
    }
    return data;
  }

  async function ensureCloudAccessToken(forceRefresh = false) {
    if (!cloudSession) {
      const error = new Error("请先登录账户");
      error.sessionExpired = true;
      throw error;
    }
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!forceRefresh && Number(cloudSession.expires_at) > nowSeconds + 30) {
      return cloudSession.access_token;
    }
    if (cloudRefreshPromise) {
      return cloudRefreshPromise;
    }
    const refreshingSession = cloudSession;
    cloudRefreshPromise = (async () => {
      if (!refreshingSession.refresh_token) {
        clearCloudSession(true);
        const error = new Error("登录已过期，请重新登录");
        error.sessionExpired = true;
        throw error;
      }
      try {
        const auth = await rawCloudRequest("/auth/v1/token?grant_type=refresh_token", {
          method: "POST",
          body: { refresh_token: refreshingSession.refresh_token }
        });
        adoptCloudSession(auth, refreshingSession.user);
        return cloudSession.access_token;
      } catch (error) {
        if (error.isNetwork) {
          throw error;
        }
        clearCloudSession(true);
        const expired = new Error("登录已过期，请重新登录");
        expired.sessionExpired = true;
        expired.status = error.status || 401;
        expired.cause = error;
        throw expired;
      }
    })().finally(() => {
      cloudRefreshPromise = null;
    });
    return cloudRefreshPromise;
  }

  async function authedCloudRequest(path, options = {}, allowRefresh = true) {
    const token = await ensureCloudAccessToken(false);
    try {
      return await rawCloudRequest(path, { ...options, token });
    } catch (error) {
      if (error.status === 401 && allowRefresh) {
        const refreshedToken = await ensureCloudAccessToken(true);
        return rawCloudRequest(path, { ...options, token: refreshedToken });
      }
      throw error;
    }
  }

  function localizeCloudError(error) {
    if (error?.isNetwork || navigator.onLine === false) {
      return "网络连接失败，数据已保存在本机，恢复网络后会自动重试。";
    }
    if (error?.sessionExpired) {
      return "登录已过期，请重新登录。本机数据没有丢失。";
    }
    if (error?.name === "QuotaExceededError") {
      return "浏览器本地存储空间不足，无法把云端档案完整保存到本机。";
    }
    const code = String(error?.code || "").toLowerCase();
    const message = String(error?.message || "");
    const lower = `${code} ${message}`.toLowerCase();
    if (lower.includes("invalid_credentials") || lower.includes("invalid login credentials")) {
      return "邮箱或密码不正确。";
    }
    if (lower.includes("email_not_confirmed") || lower.includes("email not confirmed")) {
      return "邮箱还未完成验证，请先打开验证邮件，再回来登录。";
    }
    if (lower.includes("user_already_exists") ||
      lower.includes("already registered") ||
      lower.includes("already been registered")) {
      return "这个邮箱已经注册过，请直接登录；如忘记密码，请在 Supabase 后台重置。";
    }
    if (lower.includes("weak_password") || lower.includes("password should be")) {
      return "密码强度不足，请至少输入 6 位密码。";
    }
    if (lower.includes("over_email_send_rate_limit") ||
      lower.includes("rate limit") ||
      lower.includes("too many")) {
      return "操作过于频繁，请稍等一会儿再试。";
    }
    if (lower.includes("invalid email") || lower.includes("unable to validate email")) {
      return "邮箱格式不正确，请检查后重试。";
    }
    if (lower.includes("redirect") && lower.includes("not allowed")) {
      return "当前网址尚未加入 Supabase 的允许跳转地址，请到 Authentication → URL Configuration 添加。";
    }
    if (error?.status === 403 || lower.includes("row-level security")) {
      return "云端权限校验未通过，请确认已经执行完整的建表 SQL。";
    }
    return message ? `同步失败：${message}` : "同步失败，请稍后再试。";
  }

  function setCloudMessage(element, message, type = "") {
    if (!element) {
      return;
    }
    element.textContent = message || "";
    element.classList.toggle("is-error", type === "error");
    element.classList.toggle("is-success", type === "success");
    element.classList.toggle("is-info", type === "info");
  }

  function formatCloudTime(value) {
    if (!value) {
      return "尚未同步";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "尚未同步";
    }
    return date.toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }

  function cloudStatusLabel(state) {
    const dirty = isLocalArchiveDirty();
    if (state === "syncing") return "同步中";
    if (state === "conflict") return "需选择";
    if (state === "offline") return dirty ? "离线待同步" : "离线缓存";
    if (state === "error") return dirty ? "待重试" : "同步失败";
    if (state === "pending") return "待同步";
    if (state === "synced") return "已同步";
    if (state === "idle") return "已登录";
    return "本地模式";
  }

  function updateCloudUI() {
    if (!syncAccountBtn || !syncStatusText) {
      return;
    }
    let accountLabel = "本地模式";
    let accountState = "local";
    if (cloudConfigured) {
      if (!cloudSession) {
        accountLabel = "登录同步";
        accountState = "local";
      } else {
        accountLabel = cloudStatusLabel(cloudState);
        accountState = cloudState;
      }
    }
    syncStatusText.textContent = accountLabel;
    syncAccountBtn.dataset.cloudState = accountState;
    const accountTitle = cloudConfigured
      ? `账户与云端同步：${accountLabel}`
      : "本地模式";
    syncAccountBtn.title = accountTitle;
    syncAccountBtn.setAttribute("aria-label", accountTitle);
    if (syncStatusDot) {
      syncStatusDot.setAttribute("aria-hidden", "true");
    }

    if (!cloudDialog) {
      return;
    }
    const signedIn = Boolean(cloudConfigured && cloudSession);
    if (cloudLoggedOut) {
      cloudLoggedOut.hidden = signedIn;
    }
    if (cloudLoggedIn) {
      cloudLoggedIn.hidden = !signedIn;
    }
    if (!signedIn) {
      if (cloudConflictPanel) {
        cloudConflictPanel.hidden = true;
      }
      if (cloudSignInBtn) {
        cloudSignInBtn.disabled = cloudAuthBusy;
      }
      if (cloudSignUpBtn) {
        cloudSignUpBtn.disabled = cloudAuthBusy;
      }
      return;
    }

    const meta = getCloudMeta(cloudSession.user.id);
    const total = archivePayloadTotal(getLocalArchivePayload());
    const statusLabel = cloudStatusLabel(cloudState);
    if (cloudAccountEmail) {
      cloudAccountEmail.textContent = cloudSession.user.email || "已登录账户";
    }
    if (cloudSyncStatus) {
      cloudSyncStatus.textContent = statusLabel;
    }
    if (cloudSyncDetail) {
      if (cloudState === "offline") {
        cloudSyncDetail.textContent = `本机已缓存 ${total} 项 · 联网后自动上传`;
      } else if (cloudState === "pending") {
        cloudSyncDetail.textContent = `本机 ${total} 项 · 修改等待上传`;
      } else if (cloudState === "conflict") {
        cloudSyncDetail.textContent = `本机 ${total} 项 · 等待选择保留哪一份`;
      } else {
        cloudSyncDetail.textContent = `当前设备 ${total} 项训练数据 · 自动同步到云端`;
      }
    }
    if (cloudLastSync) {
      cloudLastSync.textContent = formatCloudTime(meta.lastSyncedAt);
    }
    const hasConflict = Boolean(pendingCloudConflict && cloudState === "conflict");
    if (cloudConflictPanel) {
      cloudConflictPanel.hidden = !hasConflict;
    }
    if (cloudSyncNowBtn) {
      cloudSyncNowBtn.disabled = cloudState === "syncing" || cloudAuthBusy;
    }
    if (cloudSignOutBtn) {
      cloudSignOutBtn.disabled = cloudSignOutBusy || cloudState === "syncing";
    }
    if (cloudUseCloudBtn) {
      cloudUseCloudBtn.disabled = cloudState === "syncing";
    }
    if (cloudUseLocalBtn) {
      cloudUseLocalBtn.disabled = cloudState === "syncing";
    }
  }

  function openCloudDialog() {
    if (!cloudDialog) {
      return;
    }
    closeAthletePicker();
    cloudDialog.hidden = false;
    document.body.classList.add("cloud-dialog-open");
    setCloudMessage(cloudAuthMessage, "", "");
    updateCloudUI();
    const target = pendingCloudConflict && cloudUseCloudBtn
      ? cloudUseCloudBtn
      : (cloudSession && cloudSyncNowBtn ? cloudSyncNowBtn : cloudEmail);
    window.setTimeout(() => target?.focus(), 0);
  }

  function closeCloudDialog() {
    if (!cloudDialog || cloudDialog.hidden) {
      return;
    }
    cloudDialog.hidden = true;
    document.body.classList.remove("cloud-dialog-open");
  }

  function scheduleCloudSync(delay = CLOUD_DEBOUNCE_MS) {
    if (!cloudConfigured || !cloudSession || pendingCloudConflict) {
      return;
    }
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = window.setTimeout(() => {
      cloudSyncTimer = null;
      requestCloudSync({ manual: false });
    }, delay);
  }

  function scheduleCloudRetry() {
    if (!cloudConfigured || !cloudSession || pendingCloudConflict) {
      return;
    }
    clearTimeout(cloudRetryTimer);
    cloudRetryTimer = window.setTimeout(() => {
      cloudRetryTimer = null;
      requestCloudSync({ manual: false });
    }, CLOUD_RETRY_MS);
  }

  function requestCloudSync(options = {}) {
    if (!cloudConfigured || !cloudSession) {
      return Promise.resolve(false);
    }
    if (cloudSyncPromise) {
      cloudSyncQueuedOptions = {
        ...(cloudSyncQueuedOptions || {}),
        ...options
      };
      return cloudSyncPromise;
    }
    clearTimeout(cloudSyncTimer);
    clearTimeout(cloudRetryTimer);
    cloudSyncTimer = null;
    cloudRetryTimer = null;
    cloudSyncPromise = performCloudSync(options)
      .catch((error) => handleCloudSyncFailure(error, options))
      .finally(() => {
        cloudSyncPromise = null;
        const queued = cloudSyncQueuedOptions;
        cloudSyncQueuedOptions = null;
        if (queued && cloudSession) {
          requestCloudSync(queued);
        }
      });
    return cloudSyncPromise;
  }

  async function fetchCloudArchiveRow(userId) {
    const rows = await authedCloudRequest(
      `/rest/v1/training_archives?select=user_id,payload,schema_version,revision,updated_at&user_id=eq.${encodeURIComponent(userId)}&limit=1`
    );
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function uploadCloudArchive(payload, revision) {
    const userId = cloudSession?.user?.id;
    if (!userId) {
      const error = new Error("登录状态已失效");
      error.sessionExpired = true;
      throw error;
    }
    const rows = await authedCloudRequest("/rest/v1/training_archives?on_conflict=user_id", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation"
      },
      body: [{
        user_id: userId,
        payload,
        schema_version: CLOUD_SCHEMA_VERSION,
        revision,
        updated_at: new Date().toISOString()
      }]
    });
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  function setCloudSyncedState(message, type = "success") {
    pendingCloudConflict = null;
    cloudState = "synced";
    setCloudMessage(cloudAccountMessage, message, type);
    updateCloudUI();
  }

  async function uploadLocalPayload(options = {}) {
    if (!cloudSession) {
      return;
    }
    const changeCounterAtSnapshot = localChangeCounter;
    const payload = cloneArchivePayload(getLocalArchivePayload());
    const payloadSignature = archivePayloadSignature(payload);
    const userId = cloudSession.user.id;
    const nextRevision = Math.max(1, Number(options.revision) || 1);
    const savedRow = await uploadCloudArchive(payload, nextRevision);
    const serverRevision = Number(savedRow?.revision) || nextRevision;
    const syncedAt = new Date().toISOString();
    const currentPayload = getLocalArchivePayload();
    const changedDuringUpload = localChangeCounter !== changeCounterAtSnapshot ||
      archivePayloadSignature(currentPayload) !== payloadSignature;
    setCloudMeta(userId, {
      lastSyncedRevision: serverRevision,
      lastSyncedAt: syncedAt
    });
    if (changedDuringUpload) {
      try {
        localStorage.setItem(CLOUD_DIRTY_KEY, "1");
      } catch (error) {
        // Ignore storage access issues.
      }
      cloudState = navigator.onLine === false ? "offline" : "pending";
      updateCloudUI();
      scheduleCloudSync(200);
      return;
    }
    markLocalArchiveClean();
    setCloudSyncedState(
      payloadTotalMessage(payload, "已上传本机档案并同步"),
      "success"
    );
    if (options.manual) {
      showToast("云端同步完成");
    }
  }

  function applyCloudRowLocally(row, options = {}) {
    const payload = normalizeCloudArchivePayload(row?.payload);
    applyCloudArchivePayload(payload);
    const userId = cloudSession?.user?.id;
    if (userId) {
      setCloudMeta(userId, {
        lastSyncedRevision: Number(row?.revision) || 1,
        lastSyncedAt: new Date().toISOString()
      });
    }
    markLocalArchiveClean();
    setCloudSyncedState(
      payloadTotalMessage(payload, "已从云端同步到本机"),
      "success"
    );
    if (options.manual) {
      showToast("已同步云端最新档案");
    }
  }

  function payloadTotalMessage(payload, prefix) {
    const total = archivePayloadTotal(payload);
    return `${prefix}，共 ${total} 项数据`;
  }

  function showCloudConflict(remoteRow, remoteTotal, localTotal) {
    pendingCloudConflict = {
      remoteRevision: Number(remoteRow?.revision) || 1
    };
    cloudState = "conflict";
    if (cloudConflictText) {
      cloudConflictText.textContent = `云端已有 ${remoteTotal} 项，本机有 ${localTotal} 项，且内容不一致。请选择保留哪一份；未选择前不会覆盖任何数据。`;
    }
    setCloudMessage(
      cloudAccountMessage,
      "发现云端与本机数据不一致，请先选择保留哪一份。",
      "info"
    );
    updateCloudUI();
    showToast("云端与本机数据不一致，请在同步窗口中选择");
  }

  async function performCloudSync(options = {}) {
    if (!cloudConfigured || !cloudSession) {
      return false;
    }
    pendingCloudConflict = null;
    cloudState = "syncing";
    setCloudMessage(cloudAccountMessage, "正在与云端核对数据…", "info");
    updateCloudUI();

    if (navigator.onLine === false) {
      cloudState = "offline";
      setCloudMessage(cloudAccountMessage, "当前没有网络，数据已保存在本机，联网后会自动同步。", "info");
      updateCloudUI();
      scheduleCloudRetry();
      return false;
    }

    const userId = cloudSession.user.id;
    const remoteRow = await fetchCloudArchiveRow(userId);
    const localPayload = normalizeCloudArchivePayload(getLocalArchivePayload());
    const remotePayload = remoteRow
      ? normalizeCloudArchivePayload(remoteRow.payload)
      : normalizeCloudArchivePayload({});
    const localTotal = archivePayloadTotal(localPayload);
    const remoteTotal = archivePayloadTotal(remotePayload);
    const samePayload = Boolean(remoteRow) &&
      archivePayloadSignature(localPayload) === archivePayloadSignature(remotePayload);
    const dirty = isLocalArchiveDirty();
    const meta = getCloudMeta(userId);
    const remoteRevision = Number(remoteRow?.revision) || 0;

    if (options.forceCloud) {
      if (remoteRow) {
        applyCloudRowLocally(remoteRow, options);
        return true;
      }
      await uploadLocalPayload({
        manual: options.manual,
        revision: Math.max(1, meta.lastSyncedRevision + 1)
      });
      return true;
    }

    if (options.forceLocal) {
      await uploadLocalPayload({
        manual: options.manual,
        revision: remoteRow ? remoteRevision + 1 : 1
      });
      return true;
    }

    if (remoteRow && samePayload) {
      setCloudMeta(userId, {
        lastSyncedRevision: remoteRevision,
        lastSyncedAt: new Date().toISOString()
      });
      markLocalArchiveClean();
      setCloudSyncedState(
        remoteTotal ? `云端与本机已一致，共 ${remoteTotal} 项数据` : "已连接云端，当前没有训练数据",
        "success"
      );
      if (options.manual) {
        showToast("云端与本机已是最新");
      }
      return true;
    }

    if (!remoteRow) {
      if (localTotal > 0) {
        await uploadLocalPayload({
          manual: options.manual,
          revision: 1
        });
      } else {
        setCloudMeta(userId, {
          lastSyncedRevision: 0,
          lastSyncedAt: new Date().toISOString()
        });
        markLocalArchiveClean();
        setCloudSyncedState("已连接云端，当前没有训练数据", "success");
        if (options.manual) {
          showToast("云端连接正常，当前没有训练数据");
        }
      }
      return true;
    }

    if (!dirty) {
      if (!meta.exists && localTotal > 0) {
        showCloudConflict(remoteRow, remoteTotal, localTotal);
        return false;
      }
      applyCloudRowLocally(remoteRow, options);
      return true;
    }

    if (meta.exists && remoteRevision <= meta.lastSyncedRevision) {
      await uploadLocalPayload({
        manual: options.manual,
        revision: remoteRevision + 1
      });
      return true;
    }

    showCloudConflict(remoteRow, remoteTotal, localTotal);
    return false;
  }

  function handleCloudSyncFailure(error, options = {}) {
    const offline = Boolean(error?.isNetwork || navigator.onLine === false);
    if (error?.sessionExpired) {
      if (cloudSession) {
        clearCloudSession(true);
      }
    } else if (offline) {
      cloudState = "offline";
      setCloudMessage(
        cloudAccountMessage,
        "网络连接失败，数据已保存在本机，恢复网络后会自动重试。",
        "info"
      );
    } else {
      cloudState = "error";
      setCloudMessage(cloudAccountMessage, localizeCloudError(error), "error");
    }
    updateCloudUI();
    if (offline) {
      scheduleCloudRetry();
    }
    if (options.manual) {
      showToast(localizeCloudError(error), true);
    }
  }

  function readCloudCredentials() {
    const email = cloudEmail?.value.trim() || "";
    const password = cloudPassword?.value || "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCloudMessage(cloudAuthMessage, "请输入正确的邮箱地址。", "error");
      cloudEmail?.focus();
      return null;
    }
    if (password.length < 6) {
      setCloudMessage(cloudAuthMessage, "密码至少需要 6 位。", "error");
      cloudPassword?.focus();
      return null;
    }
    return { email, password };
  }

  async function handleCloudSignIn(event) {
    event.preventDefault();
    if (cloudAuthBusy) {
      return;
    }
    const credentials = readCloudCredentials();
    if (!credentials) {
      return;
    }
    cloudAuthBusy = true;
    setCloudMessage(cloudAuthMessage, "正在登录并连接云端…", "info");
    if (cloudSignInBtn) cloudSignInBtn.textContent = "正在登录…";
    updateCloudUI();
    try {
      const auth = await rawCloudRequest("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: credentials
      });
      adoptCloudSession(auth);
      if (cloudPassword) cloudPassword.value = "";
      pendingCloudConflict = null;
      cloudState = "idle";
      setCloudMessage(cloudAuthMessage, "", "");
      setCloudMessage(cloudAccountMessage, "登录成功，正在核对云端数据…", "info");
      cloudAuthBusy = false;
      if (cloudSignInBtn) cloudSignInBtn.textContent = "登录并同步";
      updateCloudUI();
      await requestCloudSync({ manual: false });
      showToast("登录成功");
    } catch (error) {
      setCloudMessage(cloudAuthMessage, localizeCloudError(error), "error");
    } finally {
      cloudAuthBusy = false;
      if (cloudSignInBtn) cloudSignInBtn.textContent = "登录并同步";
      updateCloudUI();
    }
  }

  async function handleCloudSignUp() {
    if (cloudAuthBusy) {
      return;
    }
    const credentials = readCloudCredentials();
    if (!credentials) {
      return;
    }
    cloudAuthBusy = true;
    setCloudMessage(cloudAuthMessage, "正在创建账户…", "info");
    if (cloudSignUpBtn) cloudSignUpBtn.textContent = "正在创建…";
    updateCloudUI();
    try {
      const auth = await rawCloudRequest("/auth/v1/signup", {
        method: "POST",
        body: credentials
      });
      if (auth?.access_token) {
        adoptCloudSession(auth);
        if (cloudPassword) cloudPassword.value = "";
        pendingCloudConflict = null;
        cloudState = "idle";
        setCloudMessage(cloudAuthMessage, "", "");
        setCloudMessage(cloudAccountMessage, "账户创建成功，正在同步档案…", "info");
        cloudAuthBusy = false;
        if (cloudSignUpBtn) cloudSignUpBtn.textContent = "创建账户";
        updateCloudUI();
        await requestCloudSync({ manual: false });
        showToast("账户已创建并登录");
      } else {
        const signupUser = auth?.user || auth;
        const identities = signupUser?.identities;
        const maybeRegistered = Array.isArray(identities) && identities.length === 0;
        setCloudMessage(
          cloudAuthMessage,
          maybeRegistered
            ? "这个邮箱可能已经注册。请直接登录，或先检查邮箱中的验证邮件。"
            : `验证邮件已发送到 ${credentials.email}。完成邮箱验证后，再回到这里登录。`,
          "success"
        );
      }
    } catch (error) {
      setCloudMessage(cloudAuthMessage, localizeCloudError(error), "error");
    } finally {
      cloudAuthBusy = false;
      if (cloudSignUpBtn) cloudSignUpBtn.textContent = "创建账户";
      updateCloudUI();
    }
  }

  async function handleCloudSignOut() {
    if (!cloudSession || cloudSignOutBusy) {
      return;
    }
    cloudSignOutBusy = true;
    updateCloudUI();
    const token = cloudSession.access_token;
    try {
      if (navigator.onLine !== false) {
        await rawCloudRequest("/auth/v1/logout", {
          method: "POST",
          token
        });
      }
    } catch (error) {
      // Local sign-out still succeeds when the network or token is unavailable.
    } finally {
      cloudSignOutBusy = false;
      clearCloudSession(false);
      setCloudMessage(cloudAuthMessage, "已退出登录。本机上的训练数据仍然保留。", "success");
      setCloudMessage(cloudAccountMessage, "", "");
      showToast("已退出云端登录");
      updateCloudUI();
    }
  }

  function setupCloudSync() {
    if (!syncAccountBtn || !cloudDialog) {
      return;
    }
    syncAccountBtn.addEventListener("click", openCloudDialog);
    cloudDialog.addEventListener("click", (event) => {
      if (event.target.closest("[data-cloud-close]")) {
        closeCloudDialog();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !cloudDialog.hidden) {
        closeCloudDialog();
      }
    });
    cloudAuthForm?.addEventListener("submit", handleCloudSignIn);
    cloudSignUpBtn?.addEventListener("click", handleCloudSignUp);
    cloudSyncNowBtn?.addEventListener("click", () => {
      setCloudMessage(cloudAccountMessage, "正在检查云端与本机数据…", "info");
      requestCloudSync({ manual: true });
    });
    cloudSignOutBtn?.addEventListener("click", handleCloudSignOut);
    cloudUseCloudBtn?.addEventListener("click", () => {
      setCloudMessage(cloudAccountMessage, "正在使用云端档案覆盖本机…", "info");
      requestCloudSync({ manual: true, forceCloud: true });
    });
    cloudUseLocalBtn?.addEventListener("click", () => {
      setCloudMessage(cloudAccountMessage, "正在把本机档案上传到云端…", "info");
      requestCloudSync({ manual: true, forceLocal: true });
    });
    window.addEventListener("online", () => {
      if (!cloudConfigured || !cloudSession) {
        return;
      }
      cloudState = isLocalArchiveDirty() ? "pending" : "idle";
      updateCloudUI();
      requestCloudSync({ manual: false });
    });
    window.addEventListener("offline", () => {
      if (!cloudConfigured || !cloudSession) {
        return;
      }
      cloudState = "offline";
      updateCloudUI();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" ||
        !cloudConfigured ||
        !cloudSession ||
        pendingCloudConflict ||
        cloudSyncPromise) {
        return;
      }
      requestCloudSync({ manual: false });
    });
    window.addEventListener("storage", (event) => {
      if (event.key === CLOUD_SESSION_KEY) {
        const previousUserId = cloudSession?.user?.id || "";
        cloudSession = readCloudSession();
        pendingCloudConflict = null;
        cloudState = cloudSession ? "idle" : "local";
        updateCloudUI();
        if (cloudSession && cloudSession.user.id !== previousUserId) {
          requestCloudSync({ manual: false });
        }
        return;
      }
      if (event.key === CLOUD_DIRTY_KEY || event.key === CLOUD_META_KEY) {
        updateCloudUI();
        return;
      }
      if (Object.values(STORAGE_KEYS).includes(event.key) && !cloudSyncPromise) {
        reloadLocalArchiveFromStorage();
      }
    });
  }

  function initializeCloudSync() {
    setupCloudSync();
    updateCloudUI();
    if (!cloudConfigured || !cloudSession) {
      return;
    }
    cloudState = isLocalArchiveDirty() ? "pending" : "idle";
    updateCloudUI();
    requestCloudSync({ manual: false });
  }

  function isValidSprint(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      Number.isFinite(Number(record.distance)) &&
      Number.isFinite(Number(record.time)));
  }

  function isValidStrength(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      typeof record.exercise === "string" &&
      Number.isFinite(Number(record.load)) &&
      Number.isFinite(Number(record.sets)) &&
      Number.isFinite(Number(record.reps)));
  }

  function isValidHealth(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      Number.isFinite(Number(record.morningHr)) &&
      Number.isFinite(Number(record.sleepHours)));
  }

  function isValidPlan(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      typeof record.title === "string" &&
      Number.isFinite(Number(record.intensity)));
  }

  function isValidSprintBenchmark(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      Number.isFinite(Number(record.distance)) &&
      Number.isFinite(Number(record.time)));
  }

  function isValidStrengthMax(record) {
    return Boolean(record &&
      typeof record.id === "string" &&
      typeof record.athlete === "string" &&
      typeof record.date === "string" &&
      typeof record.exercise === "string" &&
      Number.isFinite(Number(record.load)) &&
      Number.isFinite(Number(record.reps)));
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `sprint-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function numberOrNull(value) {
    if (value === "" || value === null || typeof value === "undefined") {
      return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function localizedNumberOrNull(value) {
    if (value === "" || value === null || typeof value === "undefined") {
      return null;
    }
    return numberOrNull(String(value).trim().replace(",", "."));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function average(values) {
    const valid = values.filter((value) => Number.isFinite(Number(value))).map(Number);
    return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null;
  }

  function median(values) {
    const valid = values.map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    if (valid.length < 2) {
      return null;
    }
    const middle = Math.floor(valid.length / 2);
    return valid.length % 2
      ? valid[middle]
      : (valid[middle - 1] + valid[middle]) / 2;
  }

  function standardDeviation(values) {
    const valid = values.map(Number).filter(Number.isFinite);
    if (!valid.length) {
      return null;
    }
    const mean = average(valid);
    return Math.sqrt(valid.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / valid.length);
  }

  function formatNumber(value, digits) {
    return Number(value).toFixed(digits);
  }

  function formatInteger(value) {
    return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Number(value));
  }

  function formatDate(date) {
    const parts = date.split("-");
    return parts.length === 3 ? `${parts[1]}.${parts[2]}` : date;
  }

  function formatFullDate(date) {
    const parts = date.split("-");
    return parts.length === 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : date;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function initials(name) {
    const clean = String(name || "").trim();
    return clean ? clean.slice(-2) : "—";
  }

  function getAllAthletes() {
    return [...new Set([
      ...sprintRecords.map((record) => record.athlete),
      ...strengthRecords.map((record) => record.athlete),
      ...healthRecords.map((record) => record.athlete),
      ...planRecords.map((record) => record.athlete),
      ...sprintBenchmarks.map((record) => record.athlete),
      ...strengthMaxRecords.map((record) => record.athlete)
    ].filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-CN"));
  }

  function getAthletePickerInputs() {
    return [
      athleteInput,
      strengthAthlete,
      healthAthlete,
      planAthlete,
      sprintBaselineAthlete,
      strengthBaselineAthlete
    ].filter(Boolean);
  }

  function closeAthletePicker() {
    if (!athletePickerMenu || athletePickerMenu.hidden) {
      return;
    }
    athletePickerMenu.hidden = true;
    if (activeAthletePickerInput) {
      activeAthletePickerInput.setAttribute("aria-expanded", "false");
    }
    activeAthletePickerInput = null;
    athletePickerActiveIndex = -1;
    athletePickerOptions = [];
  }

  function positionAthletePicker(input) {
    const rect = input.getBoundingClientRect();
    const viewportPadding = 10;
    const menuWidth = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
    const estimatedHeight = Math.min(athletePickerMenu.scrollHeight || 240, 260);
    const spaceBelow = window.innerHeight - rect.bottom - viewportPadding;
    const openAbove = spaceBelow < Math.min(estimatedHeight, 180) && rect.top > spaceBelow;
    athletePickerMenu.style.width = `${menuWidth}px`;
    athletePickerMenu.style.left = `${clamp(
      rect.left,
      viewportPadding,
      window.innerWidth - menuWidth - viewportPadding
    )}px`;
    athletePickerMenu.style.top = openAbove
      ? `${Math.max(viewportPadding, rect.top - estimatedHeight - 6)}px`
      : `${rect.bottom + 6}px`;
  }

  function updateAthletePickerHighlight() {
    [...athletePickerMenu.querySelectorAll("[data-athlete-option]")].forEach((option, index) => {
      option.classList.toggle("is-active", index === athletePickerActiveIndex);
    });
    const active = athletePickerMenu.querySelector(".is-active");
    if (active) {
      active.scrollIntoView({ block: "nearest" });
    }
  }

  function openAthletePicker(input) {
    if (!input || !athletePickerMenu) {
      return;
    }
    activeAthletePickerInput = input;
    const query = input.value.trim().toLocaleLowerCase("zh-CN");
    const names = getAllAthletes().filter((name) =>
      !query || name.toLocaleLowerCase("zh-CN").includes(query)
    );
    athletePickerOptions = names;
    athletePickerActiveIndex = names.length ? 0 : -1;
    athletePickerMenu.innerHTML = names.length
      ? names.map((name) => `
        <button class="athlete-picker-option" type="button" role="option" data-athlete-option data-value="${escapeHtml(name)}">
          <span class="athlete-picker-avatar">${escapeHtml(initials(name))}</span>
          <span>${escapeHtml(name)}</span>
        </button>
      `).join("")
      : '<p class="athlete-picker-empty">暂无匹配姓名，可直接输入新姓名</p>';
    athletePickerMenu.hidden = false;
    input.setAttribute("aria-expanded", "true");
    positionAthletePicker(input);
    updateAthletePickerHighlight();
  }

  function chooseAthlete(input, name) {
    if (!input) {
      return;
    }
    input.value = name;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    closeAthletePicker();
  }

  function setupAthletePickers() {
    getAthletePickerInputs().forEach((input) => {
      input.classList.add("athlete-picker-input");
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      input.setAttribute("aria-controls", "athletePickerMenu");
      input.setAttribute("aria-expanded", "false");
      input.addEventListener("focus", () => openAthletePicker(input));
      input.addEventListener("click", () => openAthletePicker(input));
      input.addEventListener("input", () => openAthletePicker(input));
      input.addEventListener("keydown", (event) => {
        if (!athletePickerMenu.hidden && ["ArrowDown", "ArrowUp"].includes(event.key)) {
          event.preventDefault();
          if (!athletePickerOptions.length) {
            return;
          }
          const direction = event.key === "ArrowDown" ? 1 : -1;
          athletePickerActiveIndex = (
            athletePickerActiveIndex + direction + athletePickerOptions.length
          ) % athletePickerOptions.length;
          updateAthletePickerHighlight();
          return;
        }
        if (!athletePickerMenu.hidden && event.key === "Enter" && athletePickerActiveIndex >= 0) {
          event.preventDefault();
          chooseAthlete(input, athletePickerOptions[athletePickerActiveIndex]);
          return;
        }
        if (event.key === "Escape") {
          closeAthletePicker();
        }
      });
      input.addEventListener("blur", () => {
        setTimeout(() => {
          if (!athletePickerMenu.contains(document.activeElement)) {
            closeAthletePicker();
          }
        }, 120);
      });
    });

    athletePickerMenu.addEventListener("pointerdown", (event) => {
      event.preventDefault();
    });
    athletePickerMenu.addEventListener("click", (event) => {
      const option = event.target.closest("[data-athlete-option]");
      if (!option) {
        return;
      }
      chooseAthlete(activeAthletePickerInput, option.dataset.value);
    });
    document.addEventListener("pointerdown", (event) => {
      if (
        !athletePickerMenu.hidden &&
        !athletePickerMenu.contains(event.target) &&
        !event.target.closest(".athlete-picker-input")
      ) {
        closeAthletePicker();
      }
    });
    window.addEventListener("resize", () => {
      if (activeAthletePickerInput && !athletePickerMenu.hidden) {
        positionAthletePicker(activeAthletePickerInput);
      }
    });
    window.addEventListener("scroll", () => {
      if (activeAthletePickerInput && !athletePickerMenu.hidden) {
        positionAthletePicker(activeAthletePickerInput);
      }
    }, true);
  }

  function refreshAthleteDatalist() {
    if (activeAthletePickerInput && !athletePickerMenu.hidden) {
      openAthletePicker(activeAthletePickerInput);
    }
  }

  function startOfWeekString() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const day = start.getDay() || 7;
    start.setDate(start.getDate() - day + 1);
    return localDateString(start);
  }

  function daysAgoString(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - days);
    return localDateString(date);
  }

  function setDefaultDates() {
    const today = localDateString(new Date());
    [
      dateInput,
      strengthDate,
      healthDate,
      planDate,
      summaryDate,
      sprintBaselineDate,
      strengthBaselineDate
    ].forEach((input) => {
      if (!input.value) {
        input.value = today;
      }
    });
  }

  function setFieldError(input, message) {
    const field = input.closest(".field");
    if (!field) {
      return;
    }
    field.classList.toggle("has-error", Boolean(message));
    const errorElement = field.querySelector(".field-error");
    if (errorElement) {
      errorElement.textContent = message || "";
    }
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field").forEach((field) => field.classList.remove("has-error"));
    form.querySelectorAll(".field-error").forEach((element) => {
      element.textContent = "";
    });
  }

  function updateRangeProgress(input) {
    const min = Number(input.min || 0);
    const max = Number(input.max || 10);
    const value = Number(input.value);
    input.style.setProperty("--range-progress", `${((value - min) / (max - min)) * 100}%`);
  }

  function showToast(message, isError) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.toggle("error", Boolean(isError));
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function setActiveModule(moduleName) {
    if (!["sprint", "strength", "health", "plan", "summary", "baseline"].includes(moduleName)) {
      return;
    }
    activeModule = moduleName;
    document.body.dataset.moduleTheme = moduleName;
    document.querySelectorAll("[data-module-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.modulePanel !== moduleName;
    });
    document.querySelectorAll("[data-module-target]").forEach((button) => {
      const active = button.dataset.moduleTarget === moduleName;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
  }

  function renderMetrics() {
    const allRecords = [
      ...sprintRecords,
      ...strengthRecords,
      ...healthRecords,
      ...planRecords
    ];
    const total = new Set(allRecords.map((record) => record.date)).size;
    const weekStart = startOfWeekString();
    const weekTotal = new Set(
      allRecords
        .filter((record) => record.date >= weekStart)
        .map((record) => record.date)
    ).size;

    const recentHealth = healthRecords.filter((record) => record.date >= daysAgoString(6));
    const recentScores = recentHealth.map((record) => computeReadiness(record).score);
    const readinessAverage = average(recentScores);

    $("metricRecords").textContent = total;
    $("metricAthletes").textContent = getAllAthletes().length;
    $("metricReadiness").textContent = readinessAverage === null ? "—" : Math.round(readinessAverage);
    $("metricWeek").textContent = weekTotal;
  }

  function renderNavCounts() {
    $("sprintNavCount").textContent = `${sprintRecords.length} 条`;
    $("strengthNavCount").textContent = `${strengthRecords.length} 条`;
    $("healthNavCount").textContent = `${healthRecords.length} 条`;
    $("planNavCount").textContent = `${planRecords.length} 条`;
    $("baselineNavCount").textContent = `${sprintBenchmarks.length + strengthMaxRecords.length} 项`;
    const athlete = summaryAthleteFilter.value || "all";
    const monthPrefix = summaryMonth.value || localDateString(new Date()).slice(0, 7);
    const activeDays = new Set([
      ...sprintRecords,
      ...strengthRecords,
      ...healthRecords,
      ...planRecords
    ]
      .filter((record) =>
        record.date.startsWith(monthPrefix) &&
        (athlete === "all" || record.athlete === athlete)
      )
      .map((record) => record.date)).size;
    $("summaryNavCount").textContent = `本月 ${activeDays} 天`;
  }

  function recordActions(record, type) {
    return `
      <div class="row-actions">
        <button class="row-action" type="button" data-action="edit" data-type="${type}" data-id="${escapeHtml(record.id)}" title="编辑" aria-label="编辑 ${escapeHtml(record.athlete)} 的记录">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>
        </button>
        <button class="row-action delete" type="button" data-action="delete" data-type="${type}" data-id="${escapeHtml(record.id)}" title="删除" aria-label="删除 ${escapeHtml(record.athlete)} 的记录">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>
        </button>
      </div>
    `;
  }

  function conditionText(record) {
    const parts = [];
    if (record.wind !== null && typeof record.wind !== "undefined") {
      const wind = Number(record.wind);
      parts.push(`风 ${wind > 0 ? "+" : ""}${formatNumber(wind, 1)}`);
    }
    if (record.reaction !== null && typeof record.reaction !== "undefined") {
      parts.push(`反应 ${formatNumber(record.reaction, 3)}`);
    }
    return parts.length ? parts.join(" · ") : "无记录";
  }

  function normalizeIntensityMode(value) {
    return value === "manual" ? "manual" : "auto";
  }

  function updateSprintIntensityVisibility() {
    const isManual = normalizeIntensityMode(sprintIntensityMode.value) === "manual";
    sprintManualIntensityField.hidden = !isManual;
    if (!isManual) {
      setFieldError(sprintManualIntensity, "");
    }
  }

  function setSprintIntervalRowError(row, message) {
    row.classList.toggle("has-error", Boolean(message));
    const error = row.querySelector(".interval-row-error");
    if (error) {
      error.textContent = message || "";
    }
  }

  function updateSprintIntervalNumbers() {
    [...sprintIntervalRows.querySelectorAll(".interval-sprint-row")].forEach((row, index) => {
      row.querySelector(".interval-set-number").textContent = String(index + 1);
    });
  }

  function addSprintIntervalRow(entry) {
    const row = document.createElement("div");
    row.className = "interval-sprint-row";
    row.innerHTML = `
      <span class="interval-set-number"></span>
      <label class="interval-field-distance"><input class="interval-distance" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="120" aria-label="本组距离"><small>m</small></label>
      <label class="interval-field-time"><input class="interval-time" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="15.4" aria-label="本组用时"><small>s</small></label>
      <label class="interval-field-intensity"><input class="interval-intensity" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="自动" aria-label="本组强度"><small>%</small></label>
      <label class="interval-field-rest"><em>小歇</em><input class="interval-rest" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="60" aria-label="本组后组内间歇秒数"><small>s</small></label>
      <label class="interval-field-group"><em>大组</em><input class="interval-group" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="1" aria-label="大组编号"><small>组</small></label>
      <label class="interval-field-big-rest"><em>大歇</em><input class="interval-big-rest" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="0" aria-label="大组之间间歇秒数"><small>s</small></label>
      <button class="interval-remove" type="button" title="删除这一组" aria-label="删除这一组">×</button>
      <small class="interval-intensity-source"></small>
      <small class="interval-row-error"></small>
    `;
    const distance = row.querySelector(".interval-distance");
    const time = row.querySelector(".interval-time");
    const intensity = row.querySelector(".interval-intensity");
    const rest = row.querySelector(".interval-rest");
    const group = row.querySelector(".interval-group");
    const bigRest = row.querySelector(".interval-big-rest");
    distance.value = entry?.distance ?? "";
    time.value = entry?.time ?? "";
    intensity.value = entry?.intensityMode === "manual" ? entry.intensityPercent ?? "" : "";
    rest.value = entry?.rest ?? 60;
    group.value = entry?.group ?? entry?.bigGroup ?? 1;
    bigRest.value = entry?.bigGroupRest ?? 0;
    [distance, time, intensity, rest, group, bigRest].forEach((input) => {
      input.addEventListener("input", () => {
        setSprintIntervalRowError(row, "");
        scheduleSprintCalculation();
      });
      input.addEventListener("change", scheduleSprintCalculation);
      input.addEventListener("blur", () => {
        if (input.value.includes(",")) {
          input.value = input.value.replace(",", ".");
        }
        scheduleSprintCalculation();
      });
    });
    row.querySelector(".interval-remove").addEventListener("click", () => {
      if (sprintIntervalRows.querySelectorAll(".interval-sprint-row").length <= 2) {
        showToast("速度耐力至少需要 2 组", true);
        return;
      }
      row.remove();
      updateSprintIntervalNumbers();
      updateSprintCalculation();
    });
    sprintIntervalRows.appendChild(row);
    updateSprintIntervalNumbers();
    return row;
  }

  function renderSprintIntervalRows(entries) {
    sprintIntervalRows.innerHTML = "";
    const rows = entries && entries.length ? entries : [
      { rest: 60, group: 1 },
      { rest: 60, group: 1 },
      { rest: 0, group: 1 }
    ];
    rows.forEach((entry) => addSprintIntervalRow(entry));
    updateSprintIntervalNumbers();
  }

  function readSprintIntervalEntries() {
    return [...sprintIntervalRows.querySelectorAll(".interval-sprint-row")].map((row) => ({
      row,
      distance: localizedNumberOrNull(row.querySelector(".interval-distance").value),
      time: localizedNumberOrNull(row.querySelector(".interval-time").value),
      intensity: localizedNumberOrNull(row.querySelector(".interval-intensity").value),
      rest: localizedNumberOrNull(row.querySelector(".interval-rest").value),
      group: localizedNumberOrNull(row.querySelector(".interval-group").value),
      bigGroupRest: localizedNumberOrNull(row.querySelector(".interval-big-rest").value)
    }));
  }

  function updateSprintRecordModeVisibility() {
    const resolvedFocus = sprintFocusFor({
      distance: distanceInput.value,
      sprintFocus: normalizeSprintFocus(sprintFocus.value)
    });
    const canUseInterval = resolvedFocus === "endurance";
    sprintRecordModeField.hidden = !canUseInterval;
    if (!canUseInterval) {
      sprintRecordMode.value = "single";
    }
    const isInterval = canUseInterval && normalizeSprintRecordMode(sprintRecordMode.value) === "interval";
    sprintSingleResultFields.hidden = isInterval;
    sprintConditionFields.hidden = isInterval;
    sprintIntervalFields.hidden = !isInterval;
    sprintIntervalAnalysisPanel.hidden = !isInterval;
    sprintIntensityModeRow.hidden = isInterval;
    if (isInterval && !sprintIntervalRows.children.length) {
      renderSprintIntervalRows();
    }
    return isInterval;
  }

  function updateStrengthIntensityVisibility() {
    const isManual = normalizeIntensityMode(strengthIntensityMode.value) === "manual";
    strengthManualIntensityField.hidden = !isManual;
    if (!isManual) {
      setFieldError(strengthManualIntensity, "");
    }
  }

  function normalizeSprintFocus(value) {
    return value === "speed" || value === "endurance" ? value : "auto";
  }

  function sprintFocusFor(record) {
    const selected = normalizeSprintFocus(record.sprintFocus);
    if (selected !== "auto") {
      return selected;
    }
    return Number(record.distance) >= 100 ? "endurance" : "speed";
  }

  function sprintFocusLabel(record) {
    return sprintFocusFor(record) === "endurance" ? "速度耐力" : "速度训练";
  }

  function normalizeSprintRecordMode(value) {
    return value === "interval" ? "interval" : "single";
  }

  function isIntervalSprint(record) {
    return Boolean(
      record &&
      record.sprintRecordMode === "interval" &&
      Array.isArray(record.intervalEntries) &&
      record.intervalEntries.some((entry) =>
        Number(entry.distance) > 0 &&
        Number(entry.time) > 0
      )
    );
  }

  function sprintIntervalEntries(record) {
    if (!isIntervalSprint(record)) {
      return [];
    }
    return record.intervalEntries
      .map((entry) => ({
        distance: Number(entry.distance),
        time: Number(entry.time),
        rest: Number(entry.rest || 0),
        group: Number(entry.group || entry.bigGroup || 1),
        bigGroupRest: Number(entry.bigGroupRest || 0),
        intensityPercent: Number(entry.intensityPercent),
        intensityMode: entry.intensityMode || "auto",
        intensitySource: entry.intensitySource || "",
        intensityDetail: entry.intensityDetail || ""
      }))
      .filter((entry) =>
        entry.distance > 0 &&
        entry.time > 0
      );
  }

  function intervalBaseEnergyMix(seconds) {
    if (seconds <= 2) return { phosphagen: 90, glycolytic: 8, aerobicOxidation: 2 };
    if (seconds <= 5) return { phosphagen: 82, glycolytic: 14, aerobicOxidation: 4 };
    if (seconds <= 8) return { phosphagen: 68, glycolytic: 24, aerobicOxidation: 8 };
    if (seconds <= 12) return { phosphagen: 52, glycolytic: 33, aerobicOxidation: 15 };
    if (seconds <= 20) return { phosphagen: 38, glycolytic: 40, aerobicOxidation: 22 };
    if (seconds <= 35) return { phosphagen: 24, glycolytic: 45, aerobicOxidation: 31 };
    if (seconds <= 60) return { phosphagen: 14, glycolytic: 42, aerobicOxidation: 44 };
    return { phosphagen: 6, glycolytic: 32, aerobicOxidation: 62 };
  }

  function normalizeEnergyPercentages(values) {
    const keys = Object.keys(values);
    const total = keys.reduce((sum, key) => sum + Number(values[key] || 0), 0);
    if (!total) {
      return Object.fromEntries(keys.map((key) => [key, 0]));
    }
    const normalized = Object.fromEntries(keys.map((key) => [
      key,
      (Number(values[key] || 0) / total) * 100
    ]));
    const rounded = Object.fromEntries(keys.map((key) => [
      key,
      Math.round(normalized[key])
    ]));
    const sum = keys.reduce((totalValue, key) => totalValue + rounded[key], 0);
    const difference = 100 - sum;
    const largestKey = keys.reduce((best, key) =>
      rounded[key] > rounded[best] ? key : best
    , keys[0]);
    rounded[largestKey] += difference;
    return rounded;
  }

  function estimateIntervalEnergySystems(entries) {
    let phosphagen = 0;
    let anaerobicGlycolysis = 0;
    let aerobicGlycolysis = 0;
    let aerobicOxidation = 0;
    let totalWeight = 0;
    entries.forEach((entry, index) => {
      const seconds = Number(entry.time);
      const base = intervalBaseEnergyMix(seconds);
      const intensity = clamp(Number(entry.intensityPercent) || 80, 60, 130);
      const anaerobicBoost = (intensity - 85) / 35;
      const next = entries[index + 1];
      const crossesGroup = next &&
        Number(entry.group || 1) !== Number(next.group || 1);
      const restAfter = crossesGroup
        ? Number(entry.bigGroupRest ?? entry.rest ?? 0)
        : Number(entry.rest || 0);

      let mix = {
        phosphagen: base.phosphagen + anaerobicBoost * 7,
        glycolytic: base.glycolytic + anaerobicBoost * 5,
        aerobicOxidation: base.aerobicOxidation - anaerobicBoost * 12
      };
      if (restAfter >= 120) {
        mix.phosphagen += 8;
        mix.glycolytic -= 5;
        mix.aerobicOxidation -= 3;
      } else if (restAfter <= 30) {
        mix.phosphagen -= 7;
        mix.glycolytic += 4;
        mix.aerobicOxidation += 3;
      }
      mix = normalizeEnergyPercentages({
        phosphagen: Math.max(0, mix.phosphagen),
        glycolytic: Math.max(0, mix.glycolytic),
        aerobicOxidation: Math.max(0, mix.aerobicOxidation)
      });
      const anaerobicShare = clamp(
        0.82 -
        Math.max(0, seconds - 6) / 60 -
        Math.max(0, 96 - intensity) * 0.004 -
        (restAfter >= 120 ? 0.04 : restAfter <= 30 ? -0.06 : 0),
        0.35,
        0.92
      );
      const anaerobicPart = mix.glycolytic * anaerobicShare;
      const aerobicGlycolysisPart = mix.glycolytic * (1 - anaerobicShare);
      mix = normalizeEnergyPercentages({
        phosphagen: mix.phosphagen,
        anaerobicGlycolysis: anaerobicPart,
        aerobicGlycolysis: aerobicGlycolysisPart,
        aerobicOxidation: mix.aerobicOxidation
      });
      const weight = Math.max(seconds, 0.1);
      phosphagen += mix.phosphagen * weight;
      anaerobicGlycolysis += mix.anaerobicGlycolysis * weight;
      aerobicGlycolysis += mix.aerobicGlycolysis * weight;
      aerobicOxidation += mix.aerobicOxidation * weight;
      totalWeight += weight;
    });
    const normalized = normalizeEnergyPercentages({
      phosphagen: totalWeight ? phosphagen / totalWeight : 0,
      anaerobicGlycolysis: totalWeight ? anaerobicGlycolysis / totalWeight : 0,
      aerobicGlycolysis: totalWeight ? aerobicGlycolysis / totalWeight : 0,
      aerobicOxidation: totalWeight ? aerobicOxidation / totalWeight : 0
    });
    return {
      ...normalized,
      glycolytic: normalized.anaerobicGlycolysis + normalized.aerobicGlycolysis,
      aerobic: normalized.aerobicOxidation
    };
  }

  function analyzeSprintInterval(entries) {
    const valid = Array.isArray(entries) ? entries.filter((entry) =>
      Number(entry.distance) > 0 &&
      Number(entry.time) > 0
    ) : [];
    if (!valid.length) {
      return null;
    }
    const reps = valid.length;
    const totalDistance = valid.reduce((sum, entry) => sum + Number(entry.distance), 0);
    const totalWorkTime = valid.reduce((sum, entry) => sum + Number(entry.time), 0);
    const transitionEntries = valid.slice(0, -1);
    const smallRestEntries = transitionEntries.filter((entry, index) =>
      Number(entry.group || 1) === Number(valid[index + 1]?.group || 1)
    );
    const bigRestEntries = transitionEntries.filter((entry, index) =>
      Number(entry.group || 1) !== Number(valid[index + 1]?.group || 1)
    );
    const totalSmallRestTime = smallRestEntries.reduce((sum, entry) =>
      sum + Number(entry.rest || 0), 0
    );
    const totalBigRestTime = bigRestEntries.reduce((sum, entry) =>
      sum + Number(entry.bigGroupRest ?? entry.rest ?? 0), 0
    );
    const totalRestTime = totalSmallRestTime + totalBigRestTime;
    const averageDistance = totalDistance / reps;
    const averageSmallRest = average(smallRestEntries.map((entry) => entry.rest));
    const averageBigRest = average(bigRestEntries.map((entry) =>
      entry.bigGroupRest ?? entry.rest
    ));
    const groupCount = new Set(valid.map((entry) => Number(entry.group || 1))).size;
    const averageIntensity = average(valid.map((entry) => entry.intensityPercent));
    const shortRestCount = smallRestEntries.filter((entry) =>
      Number(entry.rest || 0) <= 60
    ).length;
    const density = totalWorkTime + totalRestTime
      ? (totalWorkTime / (totalWorkTime + totalRestTime)) * 100
      : 100;
    const energySystemPercent = estimateIntervalEnergySystems(valid);
    const averageWorkTime = totalWorkTime / reps;
    const volumeIndex = clamp(totalDistance / 600, 0, 1) * 100;
    const stimulusPercent = {
      maxSpeed: Math.round(clamp(
        (averageIntensity || 0) * 0.50 +
        energySystemPercent.phosphagen * 0.35 +
        (1 - clamp(averageWorkTime / 20, 0, 1)) * 15,
        0,
        100
      )),
      speedEndurance: Math.round(clamp(
        (averageIntensity || 0) * 0.25 +
        energySystemPercent.glycolytic * 0.40 +
        density * 0.20 +
        clamp(averageDistance / 120, 0, 1) * 15,
        0,
        100
      )),
      lactateTolerance: Math.round(clamp(
        energySystemPercent.glycolytic * 0.35 +
        (100 - density) * 0.15 +
        Math.max(0, 60 - (averageSmallRest || 60)) * 0.35 +
        volumeIndex * 0.15,
        0,
        100
      )),
      specialEndurance: Math.round(clamp(
        energySystemPercent.aerobic * 0.45 +
        volumeIndex * 0.35 +
        (100 - (averageIntensity || 100)) * 0.20,
        0,
        100
      ))
    };

    let system;
    let systemKey;
    let style;
    if (totalDistance >= 600 || averageDistance >= 200 || averageIntensity < 75) {
      systemKey = "aerobic";
      system = "有氧—糖酵解系统";
      style = "专项速度耐力";
    } else if (
      averageDistance >= 80 &&
      (
        averageSmallRest <= 60 ||
        shortRestCount >= Math.max(1, smallRestEntries.length / 2)
      )
    ) {
      systemKey = "lactic";
      system = "乳酸耐受与糖酵解系统";
      style = "高乳酸速度耐力";
    } else if (averageDistance >= 80 || totalDistance >= 300) {
      systemKey = "glycolytic";
      system = "糖酵解系统";
      style = "速度耐力";
    } else if (averageDistance <= 40 && averageSmallRest >= 60) {
      systemKey = "phosphagen";
      system = "磷酸原与神经速度系统";
      style = "高速短间歇";
    } else {
      systemKey = "mixed";
      system = "磷酸原—糖酵解系统";
      style = "混合速度耐力";
    }

    const intensityExcess = Math.max(0, averageIntensity - 80);
    const smallRestStress = averageSmallRest === null
      ? 0
      : Math.max(0, 60 - averageSmallRest);
    const bigRestStress = averageBigRest === null
      ? 0
      : Math.max(0, 180 - averageBigRest) * 0.04;
    const bigRestFactor = averageBigRest === null
      ? 0
      : clamp((180 - averageBigRest) / 180, 0, 1) * 10;
    const overallIntensityScore = Math.round(clamp(
      (averageIntensity || 0) * 0.55 +
      density * 0.15 +
      volumeIndex * 0.20 +
      bigRestFactor,
      0,
      100
    ));
    const rawRecovery = 12 +
      totalDistance * 0.035 +
      totalWorkTime * 0.08 +
      (averageIntensity || 80) * 0.08 +
      intensityExcess * 0.15 +
      smallRestStress * 0.08 +
      bigRestStress +
      Math.max(0, reps - 4) * 2 +
      (systemKey === "lactic" ? 6 : 0) +
      (systemKey === "aerobic" ? 8 : 0);
    const recoveryHours = clamp(Math.round(rawRecovery / 6) * 6, 12, 96);
    const recoveryLower = Math.max(12, recoveryHours - 6);
    const recoveryUpper = Math.min(120, recoveryHours + 12);
    const advice = {
      phosphagen: "神经速度刺激为主，优先保证睡眠和下肢神经系统恢复；下一次高质量速度课前观察起跑力量和动作速度。",
      mixed: "速度与糖酵解系统同时受到刺激，下一次训练建议先安排技术或低强度恢复，再决定是否提高强度。",
      glycolytic: "糖酵解负荷明显，恢复期内避免连续安排高乳酸速度耐力；可进行轻松慢跑、活动和补水。",
      lactic: "高乳酸刺激较强，接下来 1–2 天优先恢复，避免重复高强度冲刺和大量下肢力量训练。",
      aerobic: "总训练量或专项耐力负荷较高，恢复安排应兼顾睡眠、碳水和轻松有氧活动。"
    }[systemKey];
    return {
      reps,
      totalDistance,
      totalWorkTime,
      totalRestTime,
      totalSmallRestTime,
      totalBigRestTime,
      averageDistance,
      averageRest: averageSmallRest,
      averageSmallRest,
      averageBigRest,
      groupCount,
      averageIntensity,
      shortRestCount,
      density,
      energySystemPercent,
      stimulusPercent,
      overallIntensityScore,
      system,
      systemKey,
      style,
      recoveryHours,
      recoveryLower,
      recoveryUpper,
      loadScore: overallIntensityScore,
      advice
    };
  }

  function sprintIntervalAnalysis(record) {
    return analyzeSprintInterval(sprintIntervalEntries(record));
  }

  function sprintIntervalDetailMarkup(record) {
    const entries = sprintIntervalEntries(record);
    if (!entries.length) {
      return "";
    }
    return `
      <span class="sprint-interval-log">
        ${entries.map((entry, index) => `
          <span>
            <b>G${formatNumber(entry.group, 0)} · ${formatNumber(entry.distance, 0)}m</b>
            <small>${formatNumber(entry.time, 3)}s · ${Number.isFinite(entry.intensityPercent) ? `${formatNumber(entry.intensityPercent, 1)}%` : "—"} · 小歇 ${formatNumber(entry.rest, 0)}s${entry.bigGroupRest ? ` · 大歇 ${formatNumber(entry.bigGroupRest, 0)}s` : ""}</small>
          </span>
          ${index < entries.length - 1 ? "<i>→</i>" : ""}
        `).join("")}
      </span>
    `;
  }

  function sprintConversionExponent(fromDistance, toDistance) {
    const from = Number(fromDistance);
    const to = Number(toDistance);
    const shorter = Math.min(from, to);
    const longer = Math.max(from, to);
    let exponent = 0.84 + 0.16 * (Math.min(shorter, 100) / 100);
    if (longer > 100) {
      exponent += ((longer - 100) / 100) * 0.03;
    }
    return clamp(exponent, 0.84, 1.10);
  }

  function convertSprintTime(time, fromDistance, toDistance) {
    const from = Number(fromDistance);
    const to = Number(toDistance);
    if (!from || !to || !Number(time)) {
      return null;
    }
    const exponent = sprintConversionExponent(from, to);
    return Number(time) * ((to / from) ** exponent);
  }

  function buildSprintCalculationProfile(athlete, excludeId) {
    const bestByDistance = new Map();
    const consider = (sample) => {
      const previous = bestByDistance.get(sample.distance);
      if (
        !previous ||
        sample.priority > previous.priority ||
        (sample.priority === previous.priority && sample.time < previous.time)
      ) {
        bestByDistance.set(sample.distance, sample);
      }
    };

    sprintBenchmarks
      .filter((record) => record.athlete === athlete)
      .forEach((record) => consider({
        distance: Number(record.distance),
        time: Number(record.time),
        priority: 3,
        reliability: "measured",
        source: record.sourceType || "手动最好成绩",
        recordType: "benchmark"
      }));

    sprintRecords
      .filter((record) =>
        record.athlete === athlete &&
        record.id !== excludeId &&
        !isIntervalSprint(record) &&
        isBenchmarkSprint(record)
      )
      .forEach((record) => consider({
        distance: Number(record.distance),
        time: Number(record.time),
        priority: 2,
        reliability: "measured",
        source: `${record.session || "测验"}实测`,
        recordType: "record"
      }));

    sprintRecords
      .filter((record) =>
        record.athlete === athlete &&
        record.id !== excludeId
      )
      .forEach((record) => {
        if (isIntervalSprint(record)) {
          sprintIntervalEntries(record)
            .filter((entry) => Number.isFinite(entry.intensityPercent))
            .forEach((entry) => {
              const normalizedTime = Number(entry.time) * (clamp(entry.intensityPercent, 80, 150) / 100);
              consider({
                distance: Number(entry.distance),
                time: normalizedTime,
                priority: 1,
                reliability: "estimated",
                source: "速度耐力训练表现",
                recordType: "training"
              });
            });
          return;
        }
        const intensity = Number(record.intensityPercent);
        const normalizedTime = Number.isFinite(intensity)
          ? Number(record.time) * (clamp(intensity, 80, 150) / 100)
          : Number(record.time);
        consider({
          distance: Number(record.distance),
          time: normalizedTime,
          priority: 1,
          reliability: "estimated",
          source: "训练表现",
          recordType: "training"
        });
      });

    return [...bestByDistance.values()].sort((a, b) => a.distance - b.distance);
  }

  function estimateSprintPerformance(athlete, targetDistance, excludeId) {
    const target = Number(targetDistance);
    const profile = buildSprintCalculationProfile(athlete, excludeId)
      .filter((sample) => sample.distance > 0 && sample.time > 0);
    if (!profile.length) {
      return null;
    }
    const direct = profile.find((sample) => sample.distance === target);
    if (direct) {
      return {
        distance: target,
        time: direct.time,
        low: direct.time,
        high: direct.time,
        direct: true,
        reliability: "measured",
        source: direct.source,
        basis: `同距离实测 ${formatNumber(direct.time, 3)} 秒`,
        sourceDistances: [target]
      };
    }

    const lower = [...profile].reverse().find((sample) => sample.distance < target);
    const upper = profile.find((sample) => sample.distance > target);
    if (lower && upper) {
      const localExponent = Math.log(upper.time / lower.time) /
        Math.log(upper.distance / lower.distance);
      const predicted = lower.time * ((target / lower.distance) ** localExponent);
      const uncertainty = 0.006 +
        (lower.reliability === "estimated" || upper.reliability === "estimated" ? 0.01 : 0);
      return {
        distance: target,
        time: predicted,
        low: predicted * (1 - uncertainty),
        high: predicted * (1 + uncertainty),
        direct: false,
        reliability: "interpolated",
        source: "实测区间插值",
        basis: `由 ${lower.distance}m 与 ${upper.distance}m 成绩插值`,
        sourceDistances: [lower.distance, upper.distance]
      };
    }

    const nearby = [...profile]
      .sort((a, b) =>
        Math.abs(Math.log(target / a.distance)) -
        Math.abs(Math.log(target / b.distance))
      )
      .slice(0, 3);
    const predictions = nearby.map((sample) =>
      convertSprintTime(sample.time, sample.distance, target)
    );
    const predicted = median(predictions);
    const nearestGap = Math.abs(Math.log(target / nearby[0].distance));
    const uncertainty = Math.min(
      0.12,
      0.008 +
        nearestGap * 0.025 +
        (nearby.every((sample) => sample.reliability === "estimated") ? 0.015 : 0)
    );
    return {
      distance: target,
      time: predicted,
      low: predicted * (1 - uncertainty),
      high: predicted * (1 + uncertainty),
      direct: false,
      reliability: "extrapolated",
      source: nearby.some((sample) => sample.recordType === "training")
        ? "训练水平模型估算"
        : "短跑分段模型估算",
      basis: `参照 ${nearby.map((sample) => `${sample.distance}m`).join("、")} 推算`,
      sourceDistances: nearby.map((sample) => sample.distance)
    };
  }

  function sprintEquivalentBaseline(athlete, distance, excludeId, currentTime) {
    const targetDistance = Number(distance);
    const estimate = estimateSprintPerformance(athlete, targetDistance, excludeId);
    if (estimate) {
      return {
        time: estimate.time,
        low: estimate.low,
        high: estimate.high,
        source: estimate.source,
        sourceDistances: estimate.sourceDistances,
        converted: !estimate.direct,
        reliability: estimate.reliability,
        detail: estimate.direct
          ? `${estimate.source} ${formatNumber(estimate.time, 3)} 秒`
          : `${estimate.basis}，${formatNumber(estimate.time, 3)} 秒（${formatNumber(estimate.low, 3)}–${formatNumber(estimate.high, 3)}）`
      };
    }
    return {
      time: Number(currentTime),
      low: Number(currentTime),
      high: Number(currentTime),
      source: "首个成绩",
      sourceDistances: [],
      converted: false,
      reliability: "measured",
      detail: "当前成绩作为首个基准"
    };
  }

  function isBenchmarkSprint(record) {
    return !isIntervalSprint(record) &&
      ["比赛", "测验", "体测"].includes(record.session);
  }

  function predictSprintDistance(athlete, targetDistance) {
    return estimateSprintPerformance(athlete, targetDistance);
  }

  function renderSprintRaceModel() {
    const athlete = chartAthlete.value;
    const targets = [100, 120, 150, 200];
    const profiles = targets.map((distance) => ({
      distance,
      result: predictSprintDistance(athlete, distance)
    }));
    sprintRaceProfiles.innerHTML = profiles.map(({ distance, result }) => `
      <button class="sprint-race-profile ${result?.direct ? "direct" : result?.reliability === "interpolated" ? "interpolated" : "predicted"}" type="button" data-race-anchor="${distance}">
        <span>${distance} M</span>
        <strong>${result ? `${result.direct ? "" : "≈"}${formatNumber(result.time, 2)} s` : "—"}</strong>
        <small>${escapeHtml(result
          ? result.direct
            ? result.source
            : `${formatNumber(result.low, 2)}–${formatNumber(result.high, 2)} s · ${result.source}`
          : "缺少成绩与训练数据")}</small>
      </button>
    `).join("");

    const anchorDistance = Number(sprintRaceAnchor.value);
    const anchor = profiles.find((profile) => profile.distance === anchorDistance)?.result;
    sprintRaceProfiles.querySelectorAll("[data-race-anchor]").forEach((button) => {
      button.classList.toggle("active", Number(button.dataset.raceAnchor) === anchorDistance);
    });
    if (!anchor) {
      sprintTrainingTargets.innerHTML = '<tr><td colspan="5" class="daily-list-empty">请先录入比赛、测验或训练成绩</td></tr>';
      sprintRaceModelNote.textContent = "当前运动员暂无可用于推算的短跑成绩。";
      return;
    }
    sprintRaceModelNote.textContent = anchor.direct
      ? `${anchorDistance} 米为实测基准 ${formatNumber(anchor.time, 3)} 秒。训练目标用时按短跑能力画像生成。`
      : `${anchorDistance} 米模型估算 ${formatNumber(anchor.time, 3)} 秒，合理区间 ${formatNumber(anchor.low, 3)}–${formatNumber(anchor.high, 3)} 秒。目标用时按区间中心并除以训练强度生成。`;
    const trainingDistances = [30, 60, 80, 100, 120, 150];
    sprintTrainingTargets.innerHTML = trainingDistances.map((distance) => {
      const fullEffort = convertSprintTime(anchor.time, anchorDistance, distance);
      return `
        <tr>
          <td><span class="event-pill">${distance} M</span></td>
          ${[100, 95, 90, 85].map((intensity) => {
            const targetTime = fullEffort / (intensity / 100);
            return `<td><strong>${formatNumber(targetTime, distance < 100 ? 2 : 2)}</strong><small>s</small></td>`;
          }).join("")}
        </tr>
      `;
    }).join("");
  }

  function calculateSprintIntensity(record, options) {
    const mode = normalizeIntensityMode(record.intensityMode);
    if (mode === "manual") {
      const manual = numberOrNull(record.manualIntensity);
      return {
        percent: manual,
        mode,
        source: "手动标记",
        detail: "手动标记强度"
      };
    }
    if (Number.isFinite(Number(record.intensityPercent)) && record.intensityPercent !== null) {
      return {
        percent: Number(record.intensityPercent),
        percentLow: Number(record.intensityPercentLow) || Number(record.intensityPercent),
        percentHigh: Number(record.intensityPercentHigh) || Number(record.intensityPercent),
        mode,
        source: record.intensitySource || "综合 PB 换算",
        detail: record.intensityDetail || "",
        baselineDistance: record.intensityBaselineDistances || [],
        converted: Boolean(record.intensityConverted)
      };
    }
    const time = Number(record.time);
    if (!time) {
      return { percent: null, mode, source: "自动", detail: "" };
    }
    const excludeId = record.id || null;
    const baseline = sprintEquivalentBaseline(
      record.athlete,
      record.distance,
      excludeId,
      time
    );
    return {
      percent: (baseline.time / time) * 100,
      percentLow: (baseline.low / time) * 100,
      percentHigh: (baseline.high / time) * 100,
      mode,
      source: baseline.source,
      detail: baseline.detail,
      baselineDistance: baseline.sourceDistances,
      converted: baseline.converted,
      reliability: baseline.reliability
    };
  }

  function calculateStrengthIntensity(record) {
    const mode = normalizeIntensityMode(record.intensityMode);
    if (mode === "manual") {
      const manual = numberOrNull(record.manualIntensity);
      return {
        percent: manual,
        mode,
        source: "手动标记",
        detail: "手动标记强度"
      };
    }
    if (Number.isFinite(Number(record.strengthIntensityPercent)) &&
      record.strengthIntensityPercent !== null) {
      return {
        percent: Number(record.strengthIntensityPercent),
        mode,
        source: record.strengthIntensitySource || "个人最大 1RM",
        detail: record.strengthIntensityDetail || "",
        baseline: Number(record.strengthBaselineOneRm) || null
      };
    }
    const strengthProfile = buildStrengthCalculationProfile(
      record.athlete,
      record.exercise,
      record.id
    );
    const personalMax = strengthProfile?.oneRm || 0;
    if (isAscendingStrength(record)) {
      const analysis = strengthSetAnalysis(record);
      const baseline = personalMax || analysis.maxOneRm;
      const averagePercent = average(analysis.entries.map((entry) =>
        baseline ? (entry.load / baseline) * 100 : null
      ));
      return {
        percent: averagePercent,
        mode,
        source: strengthProfile?.source === "独立最大重量"
          ? "独立最大重量"
          : "个人最大 1RM",
        detail: baseline
          ? `个人最大估算 1RM ${formatNumber(baseline, 1)} kg`
          : "",
        baseline
      };
    }
    const load = Number(record.load);
    const oneRm = calculateOneRepMax(record.load, record.reps);
    const baseline = personalMax || oneRm;
    return {
      percent: load && baseline ? (load / baseline) * 100 : null,
      mode,
      source: strengthProfile?.source === "独立最大重量"
        ? "独立最大重量"
        : "个人最大 1RM",
      detail: baseline ? `个人最大估算 1RM ${formatNumber(baseline, 1)} kg` : "",
      baseline
    };
  }

  function intensityMarkup(info) {
    if (!Number.isFinite(Number(info?.percent))) {
      return '<span class="intensity-value is-empty">—</span>';
    }
    return `
      <span class="intensity-value" title="${escapeHtml(info.detail || "")}">
        <strong>${formatNumber(info.percent, 1)}%</strong>
        <small>${escapeHtml(info.source)}${Number.isFinite(Number(info.percentLow)) && Math.abs(info.percentHigh - info.percentLow) >= 0.4
          ? ` · ${formatNumber(info.percentLow, 1)}–${formatNumber(info.percentHigh, 1)}%`
          : ""}</small>
      </span>
    `;
  }

  function intensityText(info) {
    return Number.isFinite(Number(info?.percent))
      ? `${formatNumber(info.percent, 1)}%`
      : "—";
  }

  function planIntensityText(record) {
    const basis = record.intensityBasis || "主观标记";
    const value = Number(record.intensity);
    if (basis === "个人最佳百分比") {
      return `${formatNumber(value, 0)}% PB`;
    }
    if (basis === "1RM百分比") {
      return `${formatNumber(value, 0)}% 1RM`;
    }
    if (basis === "RPE") {
      return `RPE ${formatNumber(value, 0)}`;
    }
    return `主观 ${formatNumber(value, 0)}`;
  }

  function updateSprintRange() {
    updateRangeProgress(rpeInput);
    rpeValue.textContent = `${rpeInput.value} / 10`;
  }

  function scheduleSprintCalculation() {
    clearTimeout(sprintCalculationTimer);
    sprintCalculationTimer = setTimeout(updateSprintCalculation, 90);
  }

  function updateSprintCalculation() {
    const intervalMode = updateSprintRecordModeVisibility();
    if (intervalMode) {
      const rows = readSprintIntervalEntries();
      const computedEntries = rows.map((entry) => {
        const sourceElement = entry.row.querySelector(".interval-intensity-source");
        if (entry.distance === null || entry.time === null) {
          sourceElement.textContent = "";
          return null;
        }
        const apparentSpeed = entry.distance / entry.time;
        if (
          entry.distance <= 0 ||
          entry.time <= 0 ||
          apparentSpeed < 1 ||
          apparentSpeed > 15
        ) {
          sourceElement.textContent = "请检查距离和用时";
          return null;
        }
        if (entry.intensity !== null) {
          sourceElement.textContent = "手动强度";
          return {
            distance: entry.distance,
            time: entry.time,
            rest: entry.rest || 0,
            group: entry.group || 1,
            bigGroupRest: entry.bigGroupRest ?? 0,
            intensityPercent: entry.intensity,
            intensityMode: "manual",
            intensitySource: "手动标记",
            intensityDetail: "手动标记强度"
          };
        }
        const assessment = calculateSprintIntensity({
          id: sprintId.value,
          athlete: athleteInput.value.trim(),
          distance: entry.distance,
          time: entry.time,
          intensityMode: "auto",
          manualIntensity: null
        });
        sourceElement.textContent = Number.isFinite(Number(assessment.percent))
          ? `自动 ${formatNumber(assessment.percent, 1)}%`
          : "等待 PB 基准";
        return {
          distance: entry.distance,
          time: entry.time,
          rest: entry.rest || 0,
          group: entry.group || 1,
          bigGroupRest: entry.bigGroupRest ?? 0,
          intensityPercent: assessment.percent,
          intensityMode: "auto",
          intensitySource: assessment.source,
          intensityDetail: assessment.detail
        };
      }).filter(Boolean);
      const analysis = analyzeSprintInterval(computedEntries);
      if (analysis) {
        calcSpeed.textContent = analysis.totalWorkTime
          ? formatNumber(analysis.totalDistance / analysis.totalWorkTime, 2)
          : "—";
        calcSprintIntensity.textContent = Number.isFinite(Number(analysis.averageIntensity))
          ? `${formatNumber(analysis.averageIntensity, 1)}%`
          : "—";
        calcSprintIntensityNote.textContent = `${analysis.reps} 组 · 总量 ${formatInteger(analysis.totalDistance)} 米 · ${analysis.system}`;
        sprintIntervalSystem.textContent = analysis.system;
        sprintIntervalRecovery.textContent = `约 ${analysis.recoveryLower}–${analysis.recoveryUpper} 小时`;
        sprintIntervalReps.textContent = `${analysis.reps} 组`;
        sprintIntervalGroups.textContent = `${analysis.groupCount} 个`;
        sprintIntervalVolume.textContent = `${formatInteger(analysis.totalDistance)} 米`;
        sprintIntervalIntensity.textContent = `${formatNumber(analysis.averageIntensity, 1)}%`;
        sprintIntervalBigRest.textContent = analysis.averageBigRest === null
          ? "—"
          : `${formatNumber(analysis.averageBigRest, 0)} 秒`;
        sprintIntervalDensity.textContent = `${formatNumber(analysis.density, 1)}%`;
        sprintIntervalOverall.textContent = `${analysis.overallIntensityScore} / 100`;
        const energy = analysis.energySystemPercent;
        sprintEnergyStack.innerHTML = `
          <i class="phosphagen" style="width:${energy.phosphagen}%"></i>
          <i class="anaerobic-glycolysis" style="width:${energy.anaerobicGlycolysis}%"></i>
          <i class="aerobic-glycolysis" style="width:${energy.aerobicGlycolysis}%"></i>
          <i class="aerobic-oxidation" style="width:${energy.aerobicOxidation}%"></i>
        `;
        sprintEnergyBreakdown.innerHTML = `
          <span><i class="phosphagen"></i>磷酸原 <b>${energy.phosphagen}%</b></span>
          <span><i class="anaerobic-glycolysis"></i>无氧糖酵解 <b>${energy.anaerobicGlycolysis}%</b></span>
          <span><i class="aerobic-glycolysis"></i>有氧糖酵解 <b>${energy.aerobicGlycolysis}%</b></span>
          <span><i class="aerobic-oxidation"></i>有氧氧化 <b>${energy.aerobicOxidation}%</b></span>
        `;
        const stimulus = analysis.stimulusPercent;
        const stimulusItems = [
          ["最大速度 / 神经刺激", stimulus.maxSpeed],
          ["速度耐力刺激", stimulus.speedEndurance],
          ["乳酸耐受刺激", stimulus.lactateTolerance],
          ["专项耐力刺激", stimulus.specialEndurance]
        ];
        sprintStimulusBreakdown.innerHTML = stimulusItems.map(([label, value]) => `
          <div>
            <span>${label}<b>${value}%</b></span>
            <i><em style="width:${value}%"></em></i>
          </div>
        `).join("");
        sprintIntervalAdvice.textContent = `${analysis.style} · 整体间歇强度 ${analysis.overallIntensityScore}/100。${analysis.advice}`;
      } else {
        calcSpeed.textContent = "—";
        calcSprintIntensity.textContent = "—";
        calcSprintIntensityNote.textContent = "录入至少两组距离和用时后自动分析";
        sprintIntervalSystem.textContent = "—";
        sprintIntervalRecovery.textContent = "—";
        sprintIntervalReps.textContent = "—";
        sprintIntervalGroups.textContent = "—";
        sprintIntervalVolume.textContent = "—";
        sprintIntervalIntensity.textContent = "—";
        sprintIntervalBigRest.textContent = "—";
        sprintIntervalDensity.textContent = "—";
        sprintIntervalOverall.textContent = "—";
        sprintEnergyStack.innerHTML = "";
        sprintEnergyBreakdown.innerHTML = "";
        sprintStimulusBreakdown.innerHTML = "";
        sprintIntervalAdvice.textContent = "录入至少两组后自动分析功能系统和恢复时间。";
      }
      const selectedFocus = normalizeSprintFocus(sprintFocus.value);
      sprintFocusPreview.textContent = selectedFocus === "auto"
        ? "自动分类：速度耐力（多组间歇课）"
        : "已手动归类为速度耐力";
      return;
    }
    const distance = Number(distanceInput.value);
    const time = Number(timeInput.value);
    calcSpeed.textContent = distance > 0 && time > 0
      ? formatNumber(distance / time, 2)
      : "—";
    const intensity = calculateSprintIntensity({
      id: sprintId.value,
      athlete: athleteInput.value.trim(),
      distance,
      time,
      intensityMode: sprintIntensityMode.value,
      manualIntensity: sprintManualIntensity.value
    }, { excludeCurrent: true });
    calcSprintIntensity.textContent = Number.isFinite(Number(intensity.percent))
      ? `${formatNumber(intensity.percent, 1)}%`
      : "—";
    calcSprintIntensityNote.textContent = intensity.detail || "按同距离个人最好成绩计算";
    const selectedFocus = normalizeSprintFocus(sprintFocus.value);
    const resolvedFocus = sprintFocusFor({
      distance,
      sprintFocus: selectedFocus
    });
    sprintFocusPreview.textContent = selectedFocus === "auto"
      ? `自动分类：${resolvedFocus === "endurance" ? "速度耐力" : "速度训练"}（80 米及以下为速度，100 米及以上为速度耐力）`
      : `已手动归类为${resolvedFocus === "endurance" ? "速度耐力" : "速度训练"}`;
  }

  function validateSprintForm() {
    let valid = true;
    if (!athleteInput.value.trim()) {
      setFieldError(athleteInput, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(athleteInput, "");
    }
    if (!dateInput.value) {
      setFieldError(dateInput, "请选择训练日期");
      valid = false;
    } else {
      setFieldError(dateInput, "");
    }
    const isInterval = !sprintRecordModeField.hidden &&
      normalizeSprintRecordMode(sprintRecordMode.value) === "interval";
    if (isInterval) {
      const entries = readSprintIntervalEntries();
      entries.forEach((entry) => setSprintIntervalRowError(entry.row, ""));
      if (entries.length < 2) {
        showToast("速度耐力课至少需要 2 组", true);
        valid = false;
      }
      entries.forEach((entry) => {
        if (entry.distance === null || entry.distance <= 0) {
          setSprintIntervalRowError(entry.row, "请输入本组距离");
          valid = false;
        }
        if (entry.time === null || entry.time <= 0) {
          setSprintIntervalRowError(entry.row, "请输入本组用时");
          valid = false;
        }
        if (
          entry.distance !== null &&
          entry.time !== null &&
          entry.distance > 0 &&
          entry.time > 0
        ) {
          const apparentSpeed = entry.distance / entry.time;
          if (apparentSpeed < 1 || apparentSpeed > 15) {
            setSprintIntervalRowError(entry.row, "距离与用时不匹配，请检查输入");
            valid = false;
          }
        }
        if (entry.rest !== null && entry.rest < 0) {
          setSprintIntervalRowError(entry.row, "间歇不能为负数");
          valid = false;
        }
        if (entry.group === null || entry.group < 1 || !Number.isInteger(entry.group)) {
          setSprintIntervalRowError(entry.row, "大组编号应为大于等于 1 的整数");
          valid = false;
        }
        if (entry.bigGroupRest !== null && entry.bigGroupRest < 0) {
          setSprintIntervalRowError(entry.row, "大组间歇不能为负数");
          valid = false;
        }
        if (entry.intensity !== null && (entry.intensity < 1 || entry.intensity > 150)) {
          setSprintIntervalRowError(entry.row, "手动强度应为 1–150%");
          valid = false;
        }
      });
      return valid;
    }
    if (!timeInput.value || Number(timeInput.value) <= 0) {
      setFieldError(timeInput, "请输入有效成绩");
      valid = false;
    } else {
      setFieldError(timeInput, "");
    }
    const wind = numberOrNull(windInput.value);
    if (wind !== null && (wind < -20 || wind > 20)) {
      setFieldError(windInput, "风速范围应为 -20 至 20");
      valid = false;
    } else {
      setFieldError(windInput, "");
    }
    const reaction = numberOrNull(reactionInput.value);
    if (reaction !== null && (reaction <= 0 || reaction >= Number(timeInput.value))) {
      setFieldError(reactionInput, "反应时间应小于总成绩");
      valid = false;
    } else {
      setFieldError(reactionInput, "");
    }
    if (normalizeIntensityMode(sprintIntensityMode.value) === "manual") {
      const manual = numberOrNull(sprintManualIntensity.value);
      if (manual === null || manual < 1 || manual > 150) {
        setFieldError(sprintManualIntensity, "手动强度应为 1–150%");
        valid = false;
      } else {
        setFieldError(sprintManualIntensity, "");
      }
    }
    return valid;
  }

  function resetSprintForm() {
    sprintForm.reset();
    sprintId.value = "";
    distanceInput.value = "60";
    sprintFocus.value = "auto";
    sprintRecordMode.value = "single";
    sprintIntensityMode.value = "auto";
    rpeInput.value = "6";
    dateInput.value = localDateString(new Date());
    formTitle.textContent = "添加训练记录";
    submitLabel.textContent = "保存训练记录";
    cancelSprintEditBtn.hidden = true;
    clearFormErrors(sprintForm);
    renderSprintIntervalRows();
    updateSprintIntensityVisibility();
    updateSprintRange();
    updateSprintCalculation();
  }

  function handleSprintSubmit(event) {
    event.preventDefault();
    if (!validateSprintForm()) {
      return;
    }
    const existingIndex = sprintRecords.findIndex((record) => record.id === sprintId.value);
    const isInterval = !sprintRecordModeField.hidden &&
      normalizeSprintRecordMode(sprintRecordMode.value) === "interval";
    let record;
    if (isInterval) {
      const intervalEntries = readSprintIntervalEntries().map((entry) => {
        if (entry.intensity !== null) {
          return {
            distance: entry.distance,
            time: Number(entry.time.toFixed(3)),
            rest: entry.rest || 0,
            group: entry.group || 1,
            bigGroupRest: entry.bigGroupRest ?? 0,
            intensityMode: "manual",
            intensityPercent: entry.intensity,
            intensityPercentLow: entry.intensity,
            intensityPercentHigh: entry.intensity,
            intensitySource: "手动标记",
            intensityDetail: "手动标记强度",
            intensityBaselineDistances: []
          };
        }
        const assessment = calculateSprintIntensity({
          id: sprintId.value,
          athlete: athleteInput.value.trim(),
          distance: entry.distance,
          time: entry.time,
          intensityMode: "auto",
          manualIntensity: null
        });
        return {
          distance: entry.distance,
          time: Number(entry.time.toFixed(3)),
          rest: entry.rest || 0,
          group: entry.group || 1,
          bigGroupRest: entry.bigGroupRest ?? 0,
          intensityMode: "auto",
          intensityPercent: assessment.percent,
          intensityPercentLow: assessment.percentLow ?? assessment.percent,
          intensityPercentHigh: assessment.percentHigh ?? assessment.percent,
          intensitySource: assessment.source,
          intensityDetail: assessment.detail,
          intensityBaselineDistances: assessment.baselineDistance || []
        };
      });
      const analysis = analyzeSprintInterval(intervalEntries);
      const representative = intervalEntries.reduce((best, entry) =>
        !best || entry.distance > best.distance ? entry : best
      , null);
      record = {
        id: sprintId.value || makeId(),
        athlete: athleteInput.value.trim(),
        date: dateInput.value,
        sprintRecordMode: "interval",
        intervalEntries,
        distance: representative.distance,
        time: representative.time,
        wind: null,
        reaction: null,
        session: sessionInput.value,
        timing: timingInput.value,
        sprintFocus: "endurance",
        rpe: Number(rpeInput.value),
        intensityMode: "auto",
        manualIntensity: null,
        intensityPercent: analysis.averageIntensity,
        intensityPercentLow: average(intervalEntries.map((entry) =>
          entry.intensityPercentLow ?? entry.intensityPercent
        )),
        intensityPercentHigh: average(intervalEntries.map((entry) =>
          entry.intensityPercentHigh ?? entry.intensityPercent
        )),
        intensitySource: "组次平均",
        intensityDetail: `${analysis.reps} 组 · 总量 ${formatInteger(analysis.totalDistance)} 米 · ${analysis.system}`,
        intensityBaselineDistances: [...new Set(intervalEntries.flatMap((entry) =>
          entry.intensityBaselineDistances || []
        ))],
        intensityConverted: intervalEntries.some((entry) => entry.intensitySource === "综合 PB 换算"),
        notes: sprintNotes.value.trim()
      };
    } else {
      record = {
        id: sprintId.value || makeId(),
        athlete: athleteInput.value.trim(),
        date: dateInput.value,
        sprintRecordMode: "single",
        distance: Number(distanceInput.value),
        time: Number(Number(timeInput.value).toFixed(3)),
        wind: numberOrNull(windInput.value),
        reaction: reactionInput.value ? Number(Number(reactionInput.value).toFixed(3)) : null,
        session: sessionInput.value,
        timing: timingInput.value,
        sprintFocus: normalizeSprintFocus(sprintFocus.value),
        rpe: Number(rpeInput.value),
        intensityMode: normalizeIntensityMode(sprintIntensityMode.value),
        manualIntensity: normalizeIntensityMode(sprintIntensityMode.value) === "manual"
          ? Number(sprintManualIntensity.value)
          : null,
        notes: sprintNotes.value.trim()
      };
      if (record.intensityMode === "auto") {
        const intensity = calculateSprintIntensity(record);
        record.intensityPercent = Number.isFinite(Number(intensity.percent))
          ? intensity.percent
          : null;
        record.intensityPercentLow = Number.isFinite(Number(intensity.percentLow))
          ? intensity.percentLow
          : record.intensityPercent;
        record.intensityPercentHigh = Number.isFinite(Number(intensity.percentHigh))
          ? intensity.percentHigh
          : record.intensityPercent;
        record.intensitySource = intensity.source;
        record.intensityDetail = intensity.detail;
        record.intensityBaselineDistances = intensity.baselineDistance || [];
        record.intensityConverted = Boolean(intensity.converted);
      } else {
        record.intensityPercent = null;
        record.intensityPercentLow = null;
        record.intensityPercentHigh = null;
        record.intensitySource = "手动标记";
        record.intensityDetail = "手动标记强度";
        record.intensityBaselineDistances = [];
        record.intensityConverted = false;
      }
    }
    if (existingIndex >= 0) {
      sprintRecords[existingIndex] = record;
      showToast("短跑记录已更新");
    } else {
      sprintRecords.push(record);
      showToast("短跑记录已保存");
    }
    saveCollection(STORAGE_KEYS.sprint, sprintRecords);
    resetSprintForm();
    renderAll();
  }

  function editSprintRecord(id) {
    const record = sprintRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    sprintId.value = record.id;
    athleteInput.value = record.athlete;
    dateInput.value = record.date;
    distanceInput.value = String(record.distance);
    timeInput.value = record.time;
    windInput.value = record.wind ?? "";
    reactionInput.value = record.reaction ?? "";
    sessionInput.value = record.session || "训练";
    timingInput.value = record.timing || "电子计时";
    sprintFocus.value = normalizeSprintFocus(record.sprintFocus);
    sprintRecordMode.value = isIntervalSprint(record) ? "interval" : "single";
    if (isIntervalSprint(record)) {
      renderSprintIntervalRows(record.intervalEntries);
    } else {
      renderSprintIntervalRows();
    }
    sprintIntensityMode.value = normalizeIntensityMode(record.intensityMode);
    sprintManualIntensity.value = record.manualIntensity ?? "";
    rpeInput.value = record.rpe || 6;
    sprintNotes.value = record.notes || "";
    formTitle.textContent = "编辑训练记录";
    submitLabel.textContent = "更新训练记录";
    cancelSprintEditBtn.hidden = false;
    updateSprintIntensityVisibility();
    updateSprintRange();
    updateSprintCalculation();
    $("entryPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deleteSprintRecord(id) {
    const record = sprintRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 在 ${record.date} 的 ${record.distance} 米记录吗？`)) {
      return;
    }
    sprintRecords = sprintRecords.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.sprint, sprintRecords);
    if (sprintId.value === id) {
      resetSprintForm();
    }
    renderAll();
    showToast("短跑记录已删除");
  }

  function filteredSprintRecords() {
    const query = searchInput.value.trim().toLowerCase();
    const distance = distanceFilter.value;
    const focus = sprintFocusFilter.value;
    const filtered = sprintRecords.filter((record) => {
      const matchesQuery = !query ||
        record.athlete.toLowerCase().includes(query) ||
        (record.notes || "").toLowerCase().includes(query);
      return matchesQuery &&
        (distance === "all" || Number(record.distance) === Number(distance)) &&
        (focus === "all" || sprintFocusFor(record) === focus);
    });
    filtered.sort((a, b) => {
      if (sortSelect.value === "date-asc") {
        return a.date.localeCompare(b.date) || Number(a.time) - Number(b.time);
      }
      if (sortSelect.value === "date-desc") {
        return b.date.localeCompare(a.date) || Number(a.time) - Number(b.time);
      }
      if (sortSelect.value === "time-desc") {
        return Number(b.time) - Number(a.time) || b.date.localeCompare(a.date);
      }
      return Number(a.time) - Number(b.time) || b.date.localeCompare(a.date);
    });
    return filtered;
  }

  function renderSprintAthleteOptions() {
    const athletes = [...new Set([
      ...sprintRecords.map((record) => record.athlete),
      ...sprintBenchmarks.map((record) => record.athlete)
    ])]
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
    const current = chartAthlete.value;
    chartAthlete.innerHTML = athletes.length
      ? athletes.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("")
      : '<option value="">暂无运动员</option>';
    if (athletes.includes(current)) {
      chartAthlete.value = current;
    } else if (athletes.includes(athleteInput.value.trim())) {
      chartAthlete.value = athleteInput.value.trim();
    }
  }

  function renderSprintMetrics() {
    const speedCount = sprintRecords.filter((record) => sprintFocusFor(record) === "speed").length;
    const enduranceCount = sprintRecords.length - speedCount;
    const intensityAverage = average(
      sprintRecords.map((record) => calculateSprintIntensity(record).percent)
    );
    $("sprintMetricSpeed").textContent = String(speedCount);
    $("sprintMetricEndurance").textContent = String(enduranceCount);
    $("sprintMetricIntensity").textContent = intensityAverage === null
      ? "—"
      : `${formatNumber(intensityAverage, 1)}%`;
  }

  function renderSprintRecords() {
    const filtered = filteredSprintRecords();
    const hasRecords = sprintRecords.length > 0;
    const hasFiltered = filtered.length > 0;
    sprintEmpty.hidden = hasRecords;
    sprintFilteredEmpty.hidden = !hasRecords || hasFiltered;
    recordsBody.innerHTML = "";
    mobileRecords.innerHTML = "";
    $("recordCount").textContent = `${filtered.length} 条结果`;
    if (!hasFiltered) {
      return;
    }

    const bestByAthleteDistance = new Map();
    sprintRecords.forEach((record) => {
      if (isIntervalSprint(record)) {
        return;
      }
      const key = `${record.athlete}__${record.distance}`;
      const previous = bestByAthleteDistance.get(key);
      if (!previous || Number(record.time) < Number(previous.time)) {
        bestByAthleteDistance.set(key, record);
      }
    });

    filtered.forEach((record) => {
      const interval = isIntervalSprint(record);
      const intervalAnalysis = interval ? sprintIntervalAnalysis(record) : null;
      const speed = interval
        ? intervalAnalysis.totalDistance / intervalAnalysis.totalWorkTime
        : Number(record.distance) / Number(record.time);
      const key = `${record.athlete}__${record.distance}`;
      const sameEventCount = sprintRecords.filter((item) =>
        !isIntervalSprint(item) &&
        item.athlete === record.athlete &&
        Number(item.distance) === Number(record.distance)
      ).length;
      const isPb = !isIntervalSprint(record) &&
        bestByAthleteDistance.get(key)?.id === record.id &&
        sameEventCount > 1;
      const intensity = calculateSprintIntensity(record);
      const focus = sprintFocusFor(record);
      const focusLabel = sprintFocusLabel(record);

      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div></td>
        <td><span class="event-pill">${interval ? `${intervalAnalysis.reps} 组` : `${escapeHtml(record.distance)}M`}</span></td>
        <td><span class="sprint-focus-pill ${focus}">${escapeHtml(focusLabel)}</span></td>
        <td><span class="result">${formatNumber(interval ? intervalAnalysis.totalWorkTime : record.time, 3)}<small> s</small>${isPb ? '<span class="pb-badge">PB</span>' : ""}</span></td>
        <td><span class="speed-cell">${formatNumber(speed, 2)} <small>m/s</small></span></td>
        <td>${intensityMarkup(intensity)}</td>
        <td>${interval
          ? `<span class="conditions interval-conditions">${sprintIntervalDetailMarkup(record)}<span>${intervalAnalysis.groupCount} 大组 · 总量 ${formatInteger(intervalAnalysis.totalDistance)}m · 整体强度 ${intervalAnalysis.overallIntensityScore}/100 · 供能 磷${intervalAnalysis.energySystemPercent.phosphagen}% / 无氧糖${intervalAnalysis.energySystemPercent.anaerobicGlycolysis}% / 有氧糖${intervalAnalysis.energySystemPercent.aerobicGlycolysis}% / 有氧${intervalAnalysis.energySystemPercent.aerobicOxidation}% · 恢复约 ${intervalAnalysis.recoveryLower}–${intervalAnalysis.recoveryUpper}h</span></span>`
          : `<span class="conditions"><span>${escapeHtml(conditionText(record))}</span><span>${escapeHtml(record.timing || "电子计时")}</span></span>`}</td>
        <td><span class="session-cell">${escapeHtml(record.session || "训练")}</span></td>
        <td>${recordActions(record, "sprint")}</td>
      `;
      recordsBody.appendChild(row);

      const card = document.createElement("article");
      card.className = "record-card";
      card.innerHTML = `
        <div class="record-card-top">
          <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))} · ${escapeHtml(focusLabel)}</small></div></div>
          ${recordActions(record, "sprint")}
        </div>
        <div class="record-card-main"><span class="event-pill">${interval ? `${intervalAnalysis.reps} 组 · ${formatInteger(intervalAnalysis.totalDistance)} 米` : `${escapeHtml(record.distance)} 米`}</span><span class="result">${formatNumber(interval ? intervalAnalysis.totalWorkTime : record.time, 3)}<small> s</small>${isPb ? '<span class="pb-badge">PB</span>' : ""}</span></div>
        ${interval ? `<div class="sprint-mobile-interval">${sprintIntervalDetailMarkup(record)}</div>` : ""}
        <div class="record-card-meta"><span>均速 ${formatNumber(speed, 2)} m/s</span><span>强度 ${intensityText(intensity)} · ${escapeHtml(intensity.source)}</span></div>
        ${interval ? `<div class="sprint-mobile-analysis"><span>主要刺激</span><strong>${escapeHtml(intervalAnalysis.system)}</strong><span>大组结构</span><strong>${intervalAnalysis.groupCount} 个大组</strong><span>整体强度</span><strong>${intervalAnalysis.overallIntensityScore} / 100</strong><span>供能占比</span><strong>磷 ${intervalAnalysis.energySystemPercent.phosphagen}% / 无氧糖 ${intervalAnalysis.energySystemPercent.anaerobicGlycolysis}% / 有氧糖 ${intervalAnalysis.energySystemPercent.aerobicGlycolysis}% / 有氧 ${intervalAnalysis.energySystemPercent.aerobicOxidation}%</strong><span>速度刺激</span><strong>${intervalAnalysis.stimulusPercent.maxSpeed}% · 耐力 ${intervalAnalysis.stimulusPercent.speedEndurance}%</strong><span>建议恢复</span><strong>约 ${intervalAnalysis.recoveryLower}–${intervalAnalysis.recoveryUpper} 小时</strong></div>` : ""}
      `;
      mobileRecords.appendChild(card);
    });
  }

  function markChartExtremes(svgId, dotSelector) {
    const svg = document.getElementById(svgId);
    if (!svg) {
      return;
    }
    svg.querySelectorAll(".chart-extreme-marker").forEach((marker) => marker.remove());
    const points = [...svg.querySelectorAll(dotSelector)]
      .filter((point) => point.tagName === "circle");
    if (points.length < 2) {
      return;
    }
    const sorted = [...points].sort((a, b) =>
      Number(a.getAttribute("cy")) - Number(b.getAttribute("cy"))
    );
    const viewWidth = Number(svg.viewBox.baseVal.width) || 720;
    const viewHeight = Number(svg.viewBox.baseVal.height) || 220;
    const extremes = [
      { point: sorted[0], label: "HIGH", color: "#fff0a8" },
      { point: sorted[sorted.length - 1], label: "LOW", color: "#ff9a82" }
    ];
    extremes.forEach(({ point, label, color }) => {
      const cx = clamp(Number(point.getAttribute("cx")), 25, viewWidth - 25);
      const cy = Number(point.getAttribute("cy"));
      const nearRight = cx > viewWidth - 75;
      const labelX = nearRight ? cx - 14 : cx + 14;
      const labelY = label === "HIGH"
        ? Math.min(viewHeight - 8, cy + 22)
        : Math.max(13, cy - 14);
      const textAnchor = nearRight ? "end" : "start";
      const marker = document.createElementNS("http://www.w3.org/2000/svg", "g");
      marker.setAttribute("class", "chart-extreme-marker");
      marker.innerHTML = `
        <circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${color}" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="${color}" stroke="#fff" stroke-width="1.4"/>
        <text class="chart-extreme-label" x="${labelX}" y="${labelY}" text-anchor="${textAnchor}" fill="${color}">${label}</text>
      `;
      svg.appendChild(marker);
    });
  }

  function renderSprintChart() {
    const athlete = chartAthlete.value;
    const focus = sprintChartFocus.value;
    const points = sprintRecords
      .filter((record) =>
        record.athlete === athlete &&
        (focus === "all" || sprintFocusFor(record) === focus)
      )
      .sort((a, b) => a.date.localeCompare(b.date) || Number(a.time) - Number(b.time));
    trendChart.innerHTML = '<defs><linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ff6a" stop-opacity=".24"/><stop offset="1" stop-color="#d9ff6a" stop-opacity="0"/></linearGradient></defs>';
    if (points.length < 2) {
      chartEmpty.hidden = false;
      $("chartNote").textContent = "至少需要两条记录才能绘制趋势";
      return;
    }
    chartEmpty.hidden = true;
    $("chartNote").textContent = focus === "all"
      ? "全部短跑分类会共同显示，低位代表更快"
      : `${focus === "endurance" ? "速度耐力" : "速度训练"}记录，低位代表更快`;

    const width = 720;
    const height = 220;
    const padding = { top: 27, right: 28, bottom: 30, left: 50 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const times = points.map((record) => Number(record.time));
    let min = Math.min(...times);
    let max = Math.max(...times);
    if (min === max) {
      min -= 0.5;
      max += 0.5;
    } else {
      const buffer = (max - min) * 0.2;
      min -= buffer;
      max += buffer;
    }
    const xFor = points.length === 1
      ? () => padding.left + plotWidth / 2
      : (index) => padding.left + (plotWidth * index) / (points.length - 1);
    const yFor = (value) => padding.top + ((Number(value) - min) / (max - min)) * plotHeight;
    const grid = [];
    for (let i = 0; i < 4; i += 1) {
      const y = padding.top + (plotHeight * i) / 3;
      const value = max - ((max - min) * i) / 3;
      grid.push(`<line class="grid-line" x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}"/>`);
      grid.push(`<text class="axis-label" x="8" y="${y + 3}">${value.toFixed(2)}s</text>`);
    }
    const plotted = points.map((record, index) => ({ x: xFor(index), y: yFor(record.time), record }));
    const linePath = plotted.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
    const areaPath = `${linePath} L ${plotted.at(-1).x.toFixed(2)} ${height - padding.bottom} L ${plotted[0].x.toFixed(2)} ${height - padding.bottom} Z`;
    const dots = plotted.map((point, index) => {
      const showLabel = points.length <= 8 || index === 0 || index === points.length - 1;
      const anchor = index < 2 ? "start" : index > points.length - 3 ? "end" : "middle";
      return `
        <circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="4.5"><title>${escapeHtml(point.record.date)} · ${point.record.distance}米 · ${formatNumber(point.record.time, 3)}秒</title></circle>
        ${showLabel ? `<text class="chart-value" text-anchor="${anchor}" x="${point.x}" y="${Math.max(point.y - 12, 13)}">${formatNumber(point.record.time, 2)}</text>` : ""}
        <text class="axis-label" text-anchor="${anchor}" x="${point.x}" y="${height - 8}">${escapeHtml(formatDate(point.record.date))}</text>
      `;
    }).join("");
    trendChart.insertAdjacentHTML("beforeend", `${grid.join("")}<path class="trend-area" d="${areaPath}"/><path class="trend-line" d="${linePath}"/>${dots}`);
    markChartExtremes("trendChart", ".chart-dot");
  }

  function renderSprint() {
    renderSprintAthleteOptions();
    renderSprintMetrics();
    renderSprintRaceModel();
    renderSprintRecords();
    renderSprintChart();
  }

  function setSelectOptions(select, values, firstOption, currentValue) {
    const current = typeof currentValue === "undefined" ? select.value : currentValue;
    const options = [];
    if (firstOption) {
      options.push(`<option value="${escapeHtml(firstOption.value)}">${escapeHtml(firstOption.label)}</option>`);
    }
    options.push(...values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`));
    select.innerHTML = options.join("");
    if (values.includes(current) || current === firstOption?.value) {
      select.value = current;
    }
  }

  function calculateOneRepMax(load, reps) {
    if (!load || !reps) {
      return 0;
    }
    if (Number(reps) === 1) {
      return Number(load);
    }
    return Number(load) * (1 + Number(reps) / 30);
  }

  function calculateStrengthVolume(load, sets, reps) {
    return Number(load || 0) * Number(sets || 0) * Number(reps || 0);
  }

  function isAscendingStrength(record) {
    return Boolean(record && record.setMode === "ascending" && Array.isArray(record.setEntries));
  }

  function strengthSetEntries(record) {
    if (isAscendingStrength(record)) {
      return record.setEntries
        .map((entry) => ({
          load: Number(entry.load),
          reps: Number(entry.reps)
        }))
        .filter((entry) => entry.load > 0 && entry.reps > 0);
    }
    return [{
      load: Number(record?.load),
      reps: Number(record?.reps)
    }].filter((entry) => entry.load > 0 && entry.reps > 0);
  }

  function strengthRecordVolume(record) {
    if (!isAscendingStrength(record)) {
      return calculateStrengthVolume(record.load, record.sets, record.reps);
    }
    return strengthSetEntries(record).reduce((sum, entry) =>
      sum + entry.load * entry.reps, 0
    );
  }

  function strengthRecordOneRepMax(record) {
    if (!isAscendingStrength(record)) {
      return calculateOneRepMax(record.load, record.reps);
    }
    return strengthSetEntries(record).reduce((max, entry) =>
      Math.max(max, calculateOneRepMax(entry.load, entry.reps)), 0
    );
  }

  function buildStrengthCalculationProfile(athlete, exercise, excludeId) {
    const manualCandidates = strengthMaxRecords
      .filter((record) =>
        record.athlete === athlete &&
        record.exercise === exercise
      )
      .map((record) => ({
        oneRm: calculateOneRepMax(record.load, record.reps),
        source: "独立最大重量",
        date: record.date,
        actualLoad: Number(record.load)
      }));
    const recordCandidates = strengthRecords
      .filter((record) =>
        record.athlete === athlete &&
        record.exercise === exercise &&
        record.id !== excludeId
      )
      .map((record) => ({
        oneRm: strengthRecordOneRepMax(record),
        source: "训练记录",
        date: record.date,
        actualLoad: Number(record.load)
      }));
    const candidates = [...manualCandidates, ...recordCandidates]
      .filter((candidate) => candidate.oneRm > 0)
      .sort((a, b) => b.oneRm - a.oneRm);
    if (!candidates.length) {
      return null;
    }
    return {
      oneRm: candidates[0].oneRm,
      source: candidates[0].source,
      date: candidates[0].date,
      actualLoad: candidates[0].actualLoad,
      sampleCount: candidates.length
    };
  }

  function strengthPersonalBestOneRm(athlete, exercise, excludeId) {
    return buildStrengthCalculationProfile(athlete, exercise, excludeId)?.oneRm || 0;
  }

  function strengthSetAnalysis(record) {
    const entries = strengthSetEntries(record);
    const withOneRm = entries.map((entry) => ({
      ...entry,
      oneRm: calculateOneRepMax(entry.load, entry.reps)
    }));
    const maxOneRm = withOneRm.reduce((max, entry) => Math.max(max, entry.oneRm), 0);
    return {
      entries: withOneRm.map((entry) => ({
        ...entry,
        intensityPercent: maxOneRm ? (entry.oneRm / maxOneRm) * 100 : null
      })),
      maxOneRm,
      volume: withOneRm.reduce((sum, entry) => sum + entry.load * entry.reps, 0)
    };
  }

  function strengthRampMarkup(record) {
    if (!isAscendingStrength(record)) {
      return intensityMarkup(calculateStrengthIntensity(record));
    }
    const analysis = strengthSetAnalysis(record);
    if (!analysis.entries.length) {
      return '<span class="intensity-value is-empty">—</span>';
    }
    const baseline = Number(record.strengthBaselineOneRm) ||
      strengthPersonalBestOneRm(record.athlete, record.exercise, record.id) ||
      analysis.maxOneRm;
    return `
      <span class="strength-ramp" title="以个人最大估算 1RM ${formatNumber(baseline, 1)} kg 为 100%">
        ${analysis.entries.map((entry, index) => `
          <span>
            <b>${formatNumber(entry.load, 1)}×${formatNumber(entry.reps, 0)}</b>
            <small>${baseline ? `${formatNumber((entry.load / baseline) * 100, 1)}%` : "—"}</small>
          </span>
          ${index < analysis.entries.length - 1 ? '<i>→</i>' : ""}
        `).join("")}
      </span>
    `;
  }

  function strengthSequenceText(record) {
    if (!isAscendingStrength(record)) {
      return `${record.sets} × ${record.reps} @ ${formatNumber(record.load, 1)} kg`;
    }
    const analysis = strengthSetAnalysis(record);
    const baseline = Number(record.strengthBaselineOneRm) ||
      strengthPersonalBestOneRm(record.athlete, record.exercise, record.id) ||
      analysis.maxOneRm;
    return analysis.entries
      .map((entry) => `${formatNumber(entry.load, 1)}kg×${formatNumber(entry.reps, 0)}=${baseline ? formatNumber((entry.load / baseline) * 100, 0) : "—"}%`)
      .join(" → ");
  }

  function selectedStrengthExercise() {
    return strengthExercise.value === "自定义"
      ? customExercise.value.trim()
      : strengthExercise.value;
  }

  function updateCustomExerciseVisibility() {
    customExerciseField.hidden = strengthExercise.value !== "自定义";
    if (!customExerciseField.hidden) {
      customExercise.focus();
    }
  }

  function setStrengthSetRowError(row, message) {
    row.classList.toggle("has-error", Boolean(message));
    const error = row.querySelector(".set-row-error");
    if (error) {
      error.textContent = message || "";
    }
  }

  function updateStrengthSetNumbers() {
    [...strengthSetRows.querySelectorAll(".ascending-set-row")].forEach((row, index) => {
      row.querySelector(".set-number").textContent = String(index + 1);
    });
  }

  function addAscendingStrengthRow(entry) {
    const row = document.createElement("div");
    row.className = "ascending-set-row";
    row.innerHTML = `
      <span class="set-number"></span>
      <label>
        <input class="set-load" type="number" inputmode="decimal" min="0.1" max="1000" step="0.5" placeholder="80" aria-label="本组重量">
        <small>kg</small>
      </label>
      <label>
        <input class="set-reps" type="number" inputmode="numeric" min="1" max="50" step="1" placeholder="5" aria-label="本组次数">
        <small>次</small>
      </label>
      <span class="set-intensity">—</span>
      <button class="set-remove" type="button" title="删除这一组" aria-label="删除这一组">×</button>
      <small class="set-row-error"></small>
    `;
    const loadInput = row.querySelector(".set-load");
    const repsInput = row.querySelector(".set-reps");
    loadInput.value = entry?.load ?? "";
    repsInput.value = entry?.reps ?? "";
    [loadInput, repsInput].forEach((input) => {
      input.addEventListener("input", () => {
        setStrengthSetRowError(row, "");
        updateStrengthCalculation();
      });
    });
    row.querySelector(".set-remove").addEventListener("click", () => {
      if (strengthSetRows.querySelectorAll(".ascending-set-row").length <= 2) {
        showToast("递增组至少需要 2 组", true);
        return;
      }
      row.remove();
      updateStrengthSetNumbers();
      updateStrengthCalculation();
    });
    strengthSetRows.appendChild(row);
    updateStrengthSetNumbers();
    return row;
  }

  function renderAscendingStrengthRows(entries) {
    strengthSetRows.innerHTML = "";
    const rows = entries && entries.length ? entries : [{}, {}, {}];
    rows.forEach((entry) => addAscendingStrengthRow(entry));
    updateStrengthSetNumbers();
  }

  function readAscendingStrengthEntries() {
    return [...strengthSetRows.querySelectorAll(".ascending-set-row")].map((row) => ({
      row,
      load: numberOrNull(row.querySelector(".set-load").value),
      reps: numberOrNull(row.querySelector(".set-reps").value)
    }));
  }

  function updateStrengthSetModeVisibility() {
    const isAscending = strengthSetMode.value === "ascending";
    strengthSingleFields.hidden = isAscending;
    strengthAscendingFields.hidden = !isAscending;
    strengthIntensityModeRow.hidden = isAscending;
    if (isAscending && !strengthSetRows.children.length) {
      renderAscendingStrengthRows();
    }
  }

  function updateStrengthRange() {
    updateRangeProgress(strengthRpe);
    strengthRpeValue.textContent = `${strengthRpe.value} / 10`;
  }

  function updateStrengthCalculation() {
    if (strengthSetMode.value === "ascending") {
      const rows = readAscendingStrengthEntries();
      const entries = rows
        .filter((entry) => entry.load > 0 && entry.reps > 0)
        .map((entry) => ({ load: entry.load, reps: entry.reps }));
      const analysis = strengthSetAnalysis({ setMode: "ascending", setEntries: entries });
      const athlete = strengthAthlete.value.trim();
      const exercise = selectedStrengthExercise();
      const personalMax = strengthPersonalBestOneRm(athlete, exercise, strengthId.value);
      const personalBaseline = personalMax || analysis.maxOneRm;
      const personalIntensity = average(entries.map((entry) =>
        personalBaseline ? (entry.load / personalBaseline) * 100 : null
      ));
      rows.forEach((entry) => {
        const intensityElement = entry.row.querySelector(".set-intensity");
        intensityElement.textContent = entry.load > 0 && personalBaseline
          ? `${formatNumber((entry.load / personalBaseline) * 100, 1)}%`
          : "—";
      });
      calcOneRm.textContent = analysis.maxOneRm
        ? formatNumber(analysis.maxOneRm, 1)
        : "—";
      calcVolume.textContent = analysis.volume
        ? formatInteger(analysis.volume)
        : "—";
      calcStrengthIntensity.textContent = Number.isFinite(Number(personalIntensity))
        ? `${formatNumber(personalIntensity, 1)}%`
        : "—";
      calcStrengthIntensityNote.textContent = personalBaseline
        ? `${personalMax ? "个人最大" : "首个基准"}估算 1RM ${formatNumber(personalBaseline, 1)} kg · 组内最高 ${formatNumber(analysis.maxOneRm, 1)} kg`
        : "录入至少两组后，按最高估算 1RM 显示每组强度";
      return;
    }
    const load = Number(strengthLoad.value);
    const sets = Number(strengthSets.value);
    const reps = Number(strengthReps.value);
    const oneRm = calculateOneRepMax(load, reps);
    const volume = calculateStrengthVolume(load, sets, reps);
    calcOneRm.textContent = oneRm ? formatNumber(oneRm, 1) : "—";
    calcVolume.textContent = volume ? formatInteger(volume) : "—";
    const intensity = calculateStrengthIntensity({
      id: strengthId.value,
      athlete: strengthAthlete.value.trim(),
      exercise: selectedStrengthExercise(),
      load,
      reps,
      intensityMode: strengthIntensityMode.value,
      manualIntensity: strengthManualIntensity.value
    });
    calcStrengthIntensity.textContent = Number.isFinite(Number(intensity.percent))
      ? `${formatNumber(intensity.percent, 1)}%`
      : "—";
    calcStrengthIntensityNote.textContent = intensity.detail || "按重量占估算 1RM 的比例";
  }

  function validateStrengthForm() {
    let valid = true;
    if (!strengthAthlete.value.trim()) {
      setFieldError(strengthAthlete, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(strengthAthlete, "");
    }
    if (!strengthDate.value) {
      setFieldError(strengthDate, "请选择训练日期");
      valid = false;
    } else {
      setFieldError(strengthDate, "");
    }
    if (!selectedStrengthExercise()) {
      setFieldError(strengthExercise.value === "自定义" ? customExercise : strengthExercise, "请选择或输入训练动作");
      valid = false;
    } else {
      setFieldError(strengthExercise, "");
      setFieldError(customExercise, "");
    }
    if (strengthSetMode.value === "ascending") {
      const entries = readAscendingStrengthEntries();
      entries.forEach((entry) => setStrengthSetRowError(entry.row, ""));
      if (entries.length < 2) {
        showToast("递增组至少需要 2 组", true);
        valid = false;
      }
      entries.forEach((entry, index) => {
        if (entry.load === null || entry.load <= 0) {
          setStrengthSetRowError(entry.row, "请输入本组重量");
          valid = false;
        }
        if (entry.reps === null || entry.reps < 1) {
          setStrengthSetRowError(entry.row, "请输入本组次数");
          valid = false;
        }
        if (index > 0 && entry.load !== null && entries[index - 1].load !== null) {
          if (entry.load <= entries[index - 1].load) {
            setStrengthSetRowError(entry.row, "递增组重量需要高于上一组");
            valid = false;
          }
        }
      });
      return valid;
    }
    if (!strengthLoad.value || Number(strengthLoad.value) <= 0) {
      setFieldError(strengthLoad, "请输入有效重量");
      valid = false;
    } else {
      setFieldError(strengthLoad, "");
    }
    if (!strengthSets.value || Number(strengthSets.value) < 1) {
      setFieldError(strengthSets, "组数至少为 1");
      valid = false;
    } else {
      setFieldError(strengthSets, "");
    }
    if (!strengthReps.value || Number(strengthReps.value) < 1) {
      setFieldError(strengthReps, "次数至少为 1");
      valid = false;
    } else {
      setFieldError(strengthReps, "");
    }
    if (normalizeIntensityMode(strengthIntensityMode.value) === "manual") {
      const manual = numberOrNull(strengthManualIntensity.value);
      if (manual === null || manual < 1 || manual > 150) {
        setFieldError(strengthManualIntensity, "手动强度应为 1–150%");
        valid = false;
      } else {
        setFieldError(strengthManualIntensity, "");
      }
    }
    return valid;
  }

  function resetStrengthForm() {
    strengthForm.reset();
    strengthId.value = "";
    strengthDate.value = localDateString(new Date());
    strengthSets.value = "3";
    strengthReps.value = "5";
    strengthRpe.value = "7";
    strengthSetMode.value = "single";
    strengthIntensityMode.value = "auto";
    strengthFormTitle.textContent = "添加力量训练";
    strengthSubmitLabel.textContent = "保存力量记录";
    cancelStrengthEditBtn.hidden = true;
    customExerciseField.hidden = true;
    clearFormErrors(strengthForm);
    renderAscendingStrengthRows();
    updateStrengthSetModeVisibility();
    updateStrengthIntensityVisibility();
    updateStrengthRange();
    updateStrengthCalculation();
  }

  function handleStrengthSubmit(event) {
    event.preventDefault();
    if (!validateStrengthForm()) {
      return;
    }
    const existingIndex = strengthRecords.findIndex((record) => record.id === strengthId.value);
    const isAscending = strengthSetMode.value === "ascending";
    const ascendingEntries = isAscending
      ? readAscendingStrengthEntries().map((entry) => ({
        load: entry.load,
        reps: entry.reps
      }))
      : [];
    const topEntry = isAscending
      ? ascendingEntries.reduce((top, entry) =>
        !top || entry.load > top.load ? entry : top
      , null)
      : null;
    const record = {
      id: strengthId.value || makeId(),
      athlete: strengthAthlete.value.trim(),
      date: strengthDate.value,
      exercise: selectedStrengthExercise(),
      setMode: isAscending ? "ascending" : "single",
      setEntries: isAscending ? ascendingEntries : undefined,
      load: isAscending ? topEntry.load : Number(strengthLoad.value),
      sets: isAscending ? ascendingEntries.length : Number(strengthSets.value),
      reps: isAscending ? topEntry.reps : Number(strengthReps.value),
      rpe: Number(strengthRpe.value),
      intensityMode: isAscending ? "auto" : normalizeIntensityMode(strengthIntensityMode.value),
      manualIntensity: !isAscending && normalizeIntensityMode(strengthIntensityMode.value) === "manual"
        ? Number(strengthManualIntensity.value)
        : null,
      session: strengthSession.value,
      notes: strengthNotes.value.trim()
    };
    const intensity = calculateStrengthIntensity(record);
    record.strengthIntensityPercent = Number.isFinite(Number(intensity.percent))
      ? intensity.percent
      : null;
    record.strengthIntensitySource = intensity.source;
    record.strengthIntensityDetail = intensity.detail;
    record.strengthBaselineOneRm = intensity.baseline || null;
    if (existingIndex >= 0) {
      strengthRecords[existingIndex] = record;
      showToast("力量记录已更新");
    } else {
      strengthRecords.push(record);
      showToast("力量记录已保存");
    }
    saveCollection(STORAGE_KEYS.strength, strengthRecords);
    resetStrengthForm();
    renderAll();
  }

  function editStrengthRecord(id) {
    const record = strengthRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    strengthId.value = record.id;
    strengthAthlete.value = record.athlete;
    strengthDate.value = record.date;
    const knownExercises = [...strengthExercise.options]
      .map((option) => option.value)
      .filter((value) => value !== "自定义");
    if (knownExercises.includes(record.exercise)) {
      strengthExercise.value = record.exercise;
      customExercise.value = "";
    } else {
      strengthExercise.value = "自定义";
      customExercise.value = record.exercise;
    }
    const isAscending = isAscendingStrength(record);
    strengthSetMode.value = isAscending ? "ascending" : "single";
    if (isAscending) {
      renderAscendingStrengthRows(record.setEntries);
    } else {
      strengthLoad.value = record.load;
      strengthSets.value = record.sets;
      strengthReps.value = record.reps;
      renderAscendingStrengthRows();
    }
    strengthRpe.value = record.rpe || 7;
    strengthIntensityMode.value = normalizeIntensityMode(record.intensityMode);
    strengthManualIntensity.value = record.manualIntensity ?? "";
    strengthSession.value = record.session || "基础力量";
    strengthNotes.value = record.notes || "";
    strengthFormTitle.textContent = "编辑力量训练";
    strengthSubmitLabel.textContent = "更新力量记录";
    cancelStrengthEditBtn.hidden = false;
    customExerciseField.hidden = strengthExercise.value !== "自定义";
    updateStrengthSetModeVisibility();
    updateStrengthIntensityVisibility();
    updateStrengthRange();
    updateStrengthCalculation();
    $("strengthEntryPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deleteStrengthRecord(id) {
    const record = strengthRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 的 ${record.exercise} 力量记录吗？`)) {
      return;
    }
    strengthRecords = strengthRecords.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.strength, strengthRecords);
    if (strengthId.value === id) {
      resetStrengthForm();
    }
    renderAll();
    showToast("力量记录已删除");
  }

  function filteredStrengthRecords() {
    const query = strengthSearch.value.trim().toLowerCase();
    const exercise = strengthExerciseFilter.value;
    const filtered = strengthRecords.filter((record) => {
      const matchesQuery = !query ||
        record.athlete.toLowerCase().includes(query) ||
        record.exercise.toLowerCase().includes(query) ||
        (record.notes || "").toLowerCase().includes(query);
      return matchesQuery && (exercise === "all" || record.exercise === exercise);
    });
    filtered.sort((a, b) => {
      if (strengthSort.value === "date-asc") {
        return a.date.localeCompare(b.date) || Number(a.load) - Number(b.load);
      }
      if (strengthSort.value === "load-desc") {
        return Number(b.load) - Number(a.load) || b.date.localeCompare(a.date);
      }
      return b.date.localeCompare(a.date) || Number(b.load) - Number(a.load);
    });
    return filtered;
  }

  function renderStrengthMetrics() {
    const totalVolume = strengthRecords.reduce((sum, record) =>
      sum + strengthRecordVolume(record), 0
    );
    const weekStart = startOfWeekString();
    const weekVolume = strengthRecords
      .filter((record) => record.date >= weekStart)
      .reduce((sum, record) => sum + strengthRecordVolume(record), 0);
    const highestOneRm = strengthRecords.reduce((max, record) =>
      Math.max(max, strengthRecordOneRepMax(record)), 0
    );
    $("strengthMetricVolume").textContent = formatInteger(totalVolume);
    $("strengthMetricWeek").textContent = formatInteger(weekVolume);
    $("strengthMetricMax").textContent = highestOneRm ? formatNumber(highestOneRm, 1) : "—";
  }

  function renderStrengthOptions() {
    const allExercises = [...new Set([
      ...strengthRecords.map((record) => record.exercise),
      ...strengthMaxRecords.map((record) => record.exercise)
    ])]
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
    setSelectOptions(
      strengthExerciseFilter,
      allExercises,
      { value: "all", label: "全部动作" },
      strengthExerciseFilter.value || "all"
    );

    const athletes = [...new Set([
      ...strengthRecords.map((record) => record.athlete),
      ...strengthMaxRecords.map((record) => record.athlete)
    ])]
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
    const latestAthlete = [
      ...strengthRecords,
      ...strengthMaxRecords
    ].sort((a, b) => b.date.localeCompare(a.date))[0]?.athlete;
    const selected = athletes.includes(strengthChartAthlete.value)
      ? strengthChartAthlete.value
      : latestAthlete || "";
    setSelectOptions(
      strengthChartAthlete,
      athletes,
      athletes.length ? null : { value: "", label: "暂无运动员" },
      selected
    );

    const exercises = [...new Set(
      [...strengthRecords, ...strengthMaxRecords]
        .filter((record) => record.athlete === strengthChartAthlete.value)
        .map((record) => record.exercise)
    )].sort((a, b) => a.localeCompare(b, "zh-CN"));
    const currentExercise = exercises.includes(strengthChartExercise.value)
      ? strengthChartExercise.value
      : exercises[0] || "";
    setSelectOptions(
      strengthChartExercise,
      exercises,
      exercises.length ? null : { value: "", label: "暂无动作" },
      currentExercise
    );
  }

  function renderStrengthIntensityTargets() {
    const athlete = strengthChartAthlete.value;
    const exercise = strengthChartExercise.value;
    const profile = buildStrengthCalculationProfile(athlete, exercise, null);
    const personalMax = profile?.oneRm || 0;
    strengthPersonalMax.textContent = personalMax
      ? `${formatNumber(personalMax, 1)} kg`
      : "—";
    strengthPersonalMaxContext.textContent = athlete && exercise
      ? `${athlete} · ${exercise}${profile ? ` · ${profile.source}` : ""}`
      : "选择运动员和动作后显示";
    if (!personalMax) {
      strengthIntensityTargets.innerHTML = '<span class="daily-list-empty">暂无该动作的最大力量记录</span>';
      return;
    }
    strengthIntensityTargets.innerHTML = [95, 90, 85, 80, 75, 70].map((intensity) => `
      <span>
        <small>${intensity}%</small>
        <strong>${formatNumber(personalMax * intensity / 100, 1)} kg</strong>
      </span>
    `).join("");
  }

  function renderStrengthRecords() {
    const filtered = filteredStrengthRecords();
    const hasRecords = strengthRecords.length > 0;
    const hasFiltered = filtered.length > 0;
    strengthEmpty.hidden = hasRecords;
    strengthFilteredEmpty.hidden = !hasRecords || hasFiltered;
    strengthBody.innerHTML = "";
    strengthMobile.innerHTML = "";
    $("strengthRecordCount").textContent = `${filtered.length} 条结果`;
    if (!hasFiltered) {
      return;
    }

    filtered.forEach((record) => {
      const volume = strengthRecordVolume(record);
      const oneRm = strengthRecordOneRepMax(record);
      const intensity = calculateStrengthIntensity(record);
      const isAscending = isAscendingStrength(record);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div></td>
        <td><span class="strength-name"><strong>${escapeHtml(record.exercise)}</strong><small>${escapeHtml(record.session || "基础力量")}</small></span></td>
        <td><span class="load-cell">${isAscending ? `${record.sets} 组递增 <small>最高 ${formatNumber(record.load, 1)} kg</small>` : `${record.sets} × ${record.reps} <small>@ ${formatNumber(record.load, 1)} kg</small>`}</span></td>
        <td><span class="speed-cell">${formatInteger(volume)} <small>kg</small></span></td>
        <td>${strengthRampMarkup(record)}</td>
        <td><span class="session-cell">RPE ${record.rpe || "—"}</span></td>
        <td><span class="result strength-1rm">${formatNumber(oneRm, 1)}<small> kg</small></span></td>
        <td>${recordActions(record, "strength")}</td>
      `;
      strengthBody.appendChild(row);

      const card = document.createElement("article");
      card.className = "record-card";
      card.innerHTML = `
        <div class="record-card-top">
          <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))} · ${escapeHtml(record.session || "基础力量")}</small></div></div>
          ${recordActions(record, "strength")}
        </div>
        <div class="record-card-main"><span class="event-pill">${escapeHtml(record.exercise)}</span><span class="result">${formatNumber(record.load, 1)}<small> kg</small></span></div>
        ${isAscending
          ? `<div class="strength-mobile-ramp">${strengthRampMarkup(record)}</div>`
          : ""}
        <div class="record-card-meta"><span>${isAscending ? `${record.sets} 组递增` : `${record.sets} 组 × ${record.reps} 次`}</span><span>${isAscending ? "当前最大" : "强度"} ${isAscending ? "100.0%" : intensityText(intensity)} · 1RM ${formatNumber(oneRm, 1)} kg</span></div>
      `;
      strengthMobile.appendChild(card);
    });
  }

  function renderStrengthChart() {
    const athlete = strengthChartAthlete.value;
    const exercise = strengthChartExercise.value;
    const points = strengthRecords
      .filter((record) => record.athlete === athlete && record.exercise === exercise)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((record) => ({ ...record, oneRm: strengthRecordOneRepMax(record) }));
    strengthChart.innerHTML = '<defs><linearGradient id="strengthGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ff6a" stop-opacity=".24"/><stop offset="1" stop-color="#d9ff6a" stop-opacity="0"/></linearGradient></defs>';
    strengthChartEmpty.hidden = points.length > 0;
    if (!points.length) {
      return;
    }

    const width = 720;
    const height = 220;
    const padding = { top: 27, right: 28, bottom: 30, left: 55 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const values = points.map((record) => record.oneRm);
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (min === max) {
      min *= 0.9;
      max *= 1.1;
    } else {
      const buffer = (max - min) * 0.25;
      min = Math.max(0, min - buffer);
      max += buffer;
    }
    const xFor = points.length === 1
      ? () => padding.left + plotWidth / 2
      : (index) => padding.left + (plotWidth * index) / (points.length - 1);
    const yFor = (value) => padding.top + ((max - value) / (max - min)) * plotHeight;
    const grid = [];
    for (let i = 0; i < 4; i += 1) {
      const y = padding.top + (plotHeight * i) / 3;
      const value = max - ((max - min) * i) / 3;
      grid.push(`<line class="grid-line" x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}"/>`);
      grid.push(`<text class="axis-label" x="7" y="${y + 3}">${value.toFixed(0)}kg</text>`);
    }
    const plotted = points.map((record, index) => ({ x: xFor(index), y: yFor(record.oneRm), record }));
    const linePath = plotted.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
    const areaPath = points.length > 1
      ? `${linePath} L ${plotted.at(-1).x.toFixed(2)} ${height - padding.bottom} L ${plotted[0].x.toFixed(2)} ${height - padding.bottom} Z`
      : "";
    const dots = plotted.map((point, index) => {
      const showLabel = points.length <= 9 || index === 0 || index === points.length - 1;
      const anchor = index < 2 ? "start" : index > points.length - 3 ? "end" : "middle";
      return `
        <circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="4.5"><title>${escapeHtml(point.record.date)} · ${escapeHtml(point.record.exercise)} · 估算 1RM ${formatNumber(point.record.oneRm, 1)}kg</title></circle>
        ${showLabel ? `<text class="chart-value" text-anchor="${anchor}" x="${point.x}" y="${Math.max(point.y - 12, 13)}">${formatNumber(point.record.oneRm, 1)}</text>` : ""}
        <text class="axis-label" text-anchor="${anchor}" x="${point.x}" y="${height - 8}">${escapeHtml(formatDate(point.record.date))}</text>
      `;
    }).join("");
    strengthChart.insertAdjacentHTML("beforeend", `
      ${grid.join("")}
      ${areaPath ? `<path class="trend-area" d="${areaPath}" style="fill:url(#strengthGradient)"/>` : ""}
      ${points.length > 1 ? `<path class="trend-line" d="${linePath}"/>` : ""}
      ${dots}
    `);
    markChartExtremes("strengthChart", ".chart-dot");
  }

  function renderStrength() {
    renderStrengthMetrics();
    renderStrengthOptions();
    renderStrengthIntensityTargets();
    renderStrengthRecords();
    renderStrengthChart();
  }

  function getReadinessInfo(score) {
    if (score >= 85) {
      return {
        className: "excellent",
        label: "状态出色",
        advice: "恢复充分，可按计划进行高质量训练，同时继续关注睡眠与晨脉变化。"
      };
    }
    if (score >= 70) {
      return {
        className: "good",
        label: "状态良好",
        advice: "整体恢复较好，可完成计划训练；若晨脉连续升高，适当降低补充训练量。"
      };
    }
    if (score >= 55) {
      return {
        className: "watch",
        label: "需要关注",
        advice: "身体反馈提示恢复不足，建议控制高强度训练量，并优先改善睡眠和疲劳。"
      };
    }
    return {
      className: "low",
      label: "恢复优先",
      advice: "当前状态偏低，建议减少高负荷训练，结合主观感受和实际身体情况安排恢复。"
    };
  }

  function clockMinutes(value) {
    if (!/^\d{2}:\d{2}$/.test(String(value || ""))) {
      return null;
    }
    const [hours, minutes] = String(value).split(":").map(Number);
    return hours * 60 + minutes;
  }

  function sleepStageStatus(ratio, minRatio, maxRatio, recorded) {
    if (!recorded) {
      return "未记录";
    }
    if (ratio < minRatio) {
      return "偏少";
    }
    if (ratio > maxRatio) {
      return "偏多";
    }
    return "充足";
  }

  function sleepStageScore(ratio, minRatio, maxRatio, points, recorded) {
    if (!recorded) {
      return null;
    }
    if (ratio >= minRatio && ratio <= maxRatio) {
      return points;
    }
    if (ratio < minRatio) {
      return clamp(points * (ratio / Math.max(minRatio, 0.001)), 0, points);
    }
    return clamp(points - (ratio - maxRatio) * points * 2.5, 0, points);
  }

  function computeSleepMetrics(record) {
    const onset = clockMinutes(record.sleepOnset);
    const wake = clockMinutes(record.sleepWake);
    let windowHours = null;
    if (onset !== null && wake !== null) {
      const minutes = wake > onset ? wake - onset : wake + 1440 - onset;
      windowHours = minutes / 60;
    }
    const deep = numberOrNull(record.deepSleep);
    const light = numberOrNull(record.lightSleep);
    const rem = numberOrNull(record.remSleep);
    const reportedAwake = numberOrNull(record.awakeSleep);
    const stageValues = [deep, light, rem];
    const recordedStages = stageValues.filter((value) => value !== null && value >= 0);
    const hasStageDetails = recordedStages.length > 0;
    const stageDetailsComplete = recordedStages.length === 3;
    const stageTotal = recordedStages.reduce((sum, value) => sum + value, 0);
    const awake = reportedAwake === null && windowHours !== null && stageDetailsComplete
      ? Math.max(0, windowHours - stageTotal)
      : reportedAwake;
    const totalSleep = stageDetailsComplete
      ? stageTotal
      : clamp(Number(record.sleepHours) || 0, 0, 24);
    const awakeValue = awake === null ? 0 : awake;
    const inBed = windowHours !== null
      ? windowHours
      : Math.max(totalSleep + awakeValue, totalSleep);
    const efficiency = inBed > 0 ? clamp((totalSleep / inBed) * 100, 0, 100) : null;
    const ratio = (value) => totalSleep > 0 && value !== null ? value / totalSleep : null;
    const stageRatios = {
      deep: ratio(deep),
      light: ratio(light),
      rem: ratio(rem),
      awake: inBed > 0 && awake !== null ? awake / inBed : null
    };
    const legacyRespiratoryRate = numberOrNull(record.sleepRespiratoryRate);
    const respiratoryRateMin = numberOrNull(record.sleepRespiratoryRateMin) ??
      legacyRespiratoryRate;
    const respiratoryRateMax = numberOrNull(record.sleepRespiratoryRateMax) ??
      legacyRespiratoryRate;
    const respiratoryRate = respiratoryRateMin !== null && respiratoryRateMax !== null
      ? (respiratoryRateMin + respiratoryRateMax) / 2
      : respiratoryRateMin ?? respiratoryRateMax;
    const heartRateMin = numberOrNull(record.sleepHeartRateMin);
    const heartRateMax = numberOrNull(record.sleepHeartRateMax);
    const sleepHeartRate = heartRateMin !== null && heartRateMax !== null
      ? (heartRateMin + heartRateMax) / 2
      : heartRateMin ?? heartRateMax;
    return {
      onset,
      wake,
      windowHours,
      deep,
      light,
      rem,
      awake,
      hasStageDetails,
      stageDetailsComplete,
      stageTotal,
      totalSleep,
      inBed,
      efficiency,
      stageRatios,
      respiratoryRate,
      respiratoryRateMin,
      respiratoryRateMax,
      respiratoryRateRange: respiratoryRateMin !== null && respiratoryRateMax !== null
        ? respiratoryRateMax - respiratoryRateMin
        : null,
      heartRateMin,
      heartRateMax,
      sleepHeartRate,
      heartRateRange: heartRateMin !== null && heartRateMax !== null
        ? heartRateMax - heartRateMin
        : null,
      statuses: {
        deep: sleepStageStatus(stageRatios.deep, 0.15, 0.25, deep !== null),
        light: sleepStageStatus(stageRatios.light, 0.40, 0.65, light !== null),
        rem: sleepStageStatus(stageRatios.rem, 0.18, 0.25, rem !== null),
        awake: awake === null
          ? "未记录"
          : stageRatios.awake <= 0.08 ? "正常" : "偏多"
      }
    };
  }

  function computeSleepQuality(record) {
    const metrics = computeSleepMetrics(record);
    const manualQuality = clamp(Number(record.sleepQuality) || 3, 1, 5);
    const duration = clamp(metrics.totalSleep, 0, 24);
    let durationScore;
    if (duration >= 7 && duration <= 9) {
      durationScore = 30;
    } else if (duration < 7) {
      durationScore = clamp(30 - (7 - duration) * 7.5, 0, 30);
    } else {
      durationScore = clamp(30 - (duration - 9) * 5, 12, 30);
    }

    const manualStageFallback = ((manualQuality - 1) / 4) * 60;
    const stageRecorded = metrics.hasStageDetails &&
      metrics.deep !== null &&
      metrics.light !== null &&
      metrics.rem !== null &&
      metrics.totalSleep > 0;
    const deepScore = stageRecorded
      ? sleepStageScore(metrics.stageRatios.deep, 0.15, 0.25, 20, true)
      : null;
    const lightScore = stageRecorded
      ? sleepStageScore(metrics.stageRatios.light, 0.40, 0.65, 10, true)
      : null;
    const remScore = stageRecorded
      ? sleepStageScore(metrics.stageRatios.rem, 0.18, 0.25, 20, true)
      : null;
    const awakeScore = metrics.awake !== null && metrics.inBed > 0
      ? sleepStageScore(metrics.stageRatios.awake, 0, 0.08, 10, true) ?? 0
      : null;
    const stageScores = stageRecorded
      ? (deepScore || 0) + (lightScore || 0) + (remScore || 0) + (awakeScore || 0)
      : manualStageFallback;

    let respiratoryScore;
    if (metrics.respiratoryRate === null) {
      respiratoryScore = 4;
    } else if (metrics.respiratoryRate >= 12 && metrics.respiratoryRate <= 20) {
      respiratoryScore = 3;
    } else if (
      (metrics.respiratoryRate >= 10 && metrics.respiratoryRate < 12) ||
      (metrics.respiratoryRate > 20 && metrics.respiratoryRate <= 24)
    ) {
      respiratoryScore = 2;
    } else {
      respiratoryScore = 0;
    }
    if (metrics.respiratoryRate !== null) {
      respiratoryScore += metrics.respiratoryRateRange === null
        ? 1
        : metrics.respiratoryRateRange <= 6
          ? 2
          : metrics.respiratoryRateRange <= 10
            ? 1
            : 0;
    }

    let heartScore = 3;
    if (metrics.sleepHeartRate !== null) {
      heartScore = metrics.sleepHeartRate >= 40 && metrics.sleepHeartRate <= 65 ? 3 : 0;
      if (metrics.heartRateRange !== null) {
        heartScore += metrics.heartRateRange <= 15 ? 2 : metrics.heartRateRange <= 25 ? 1 : 0;
      } else {
        heartScore += 1;
      }
    } else {
      heartScore = 4;
    }

    const components = {
      duration: durationScore,
      stages: stageScores,
      respiratory: respiratoryScore,
      heartRate: heartScore
    };
    const score = Math.round(clamp(
      Object.values(components).reduce((sum, value) => sum + value, 0),
      0,
      100
    ));
    const info = score >= 85
      ? { className: "excellent", label: "睡眠质量优秀" }
      : score >= 70
        ? { className: "good", label: "睡眠质量良好" }
        : score >= 55
          ? { className: "watch", label: "睡眠质量需关注" }
          : { className: "low", label: "睡眠恢复不足" };
    return {
      score,
      ...info,
      components,
      metrics,
      stageRecorded
    };
  }

  function computeHeartRateComponentScore(heartRate, baseline, maxPoints) {
    if (!heartRate) {
      return 0;
    }
    if (baseline === null) {
      return maxPoints * 0.8;
    }
    const delta = heartRate - baseline;
    if (delta <= 2) {
      return maxPoints;
    }
    if (delta <= 5) {
      return maxPoints * 0.8;
    }
    if (delta <= 9) {
      return maxPoints * 0.5;
    }
    if (delta <= 13) {
      return maxPoints * 0.2;
    }
    return 0;
  }

  function computeReadiness(record) {
    const sleepQualityInfo = computeSleepQuality(record);
    const sleep = clamp(sleepQualityInfo.metrics.totalSleep || Number(record.sleepHours) || 0, 0, 24);
    const fatigueValue = clamp(Number(record.fatigue) || 1, 1, 5);
    const sorenessValue = clamp(Number(record.soreness) || 1, 1, 5);
    const stressValue = clamp(Number(record.stress) || 1, 1, 5);
    const moodValue = clamp(Number(record.mood) || 1, 1, 5);
    const heartRate = Number(record.morningHr) || 0;
    const dailyRestingHeartRate = Number(record.restingHr) || 0;

    let sleepDurationScore;
    if (sleep >= 7 && sleep <= 9) {
      sleepDurationScore = 30;
    } else if (sleep < 7) {
      sleepDurationScore = clamp(30 - (7 - sleep) * 7.5, 0, 30);
    } else {
      sleepDurationScore = clamp(30 - (sleep - 9) * 5, 15, 30);
    }

    const previous = healthRecords
      .filter((item) =>
        item.athlete === record.athlete &&
        item.date < record.date &&
        Number(item.morningHr) > 0
      )
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);
    const baselineHr = average(previous.map((item) => item.morningHr));
    const hrDelta = baselineHr === null || !heartRate ? 0 : heartRate - baselineHr;
    const previousResting = healthRecords
      .filter((item) =>
        item.athlete === record.athlete &&
        item.date < record.date &&
        Number(item.restingHr) > 0
      )
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);
    const restingBaselineHr = average(previousResting.map((item) => item.restingHr));
    const restingHrDelta = restingBaselineHr === null || !dailyRestingHeartRate
      ? 0
      : dailyRestingHeartRate - restingBaselineHr;
    const hasDailyResting = dailyRestingHeartRate > 0;
    const morningHeartRateScore = computeHeartRateComponentScore(
      heartRate,
      baselineHr,
      hasDailyResting ? 5 : 10
    );
    const restingHeartRateScore = hasDailyResting
      ? computeHeartRateComponentScore(dailyRestingHeartRate, restingBaselineHr, 5)
      : 0;

    const components = {
      sleepDuration: sleepDurationScore,
      sleepQuality: (sleepQualityInfo.score / 100) * 15,
      fatigue: ((5 - fatigueValue) / 4) * 15,
      soreness: ((5 - sorenessValue) / 4) * 10,
      stress: ((5 - stressValue) / 4) * 10,
      mood: ((moodValue - 1) / 4) * 10,
      morningHr: morningHeartRateScore,
      restingHr: restingHeartRateScore
    };
    const score = Math.round(clamp(
      Object.values(components).reduce((sum, value) => sum + value, 0),
      0,
      100
    ));
    return {
      score,
      ...getReadinessInfo(score),
      components,
      baselineHr,
      hrDelta,
      restingBaselineHr,
      restingHrDelta,
      sleepQuality: sleepQualityInfo
    };
  }

  function updateWellnessLabels() {
    const fields = [
      ["sleepQuality", "sleepQualityValue"],
      ["fatigue", "fatigueValue"],
      ["soreness", "sorenessValue"],
      ["stress", "stressValue"],
      ["mood", "moodValue"]
    ];
    fields.forEach(([inputId, labelId]) => {
      const input = $(inputId);
      $(labelId).textContent = `${input.value} / 5`;
      updateRangeProgress(input);
    });
  }

  function updateSleepDetailPreview() {
    const candidate = {
      sleepOnset: sleepOnset.value,
      sleepWake: sleepWake.value,
      deepSleep: numberOrNull(deepSleep.value),
      lightSleep: numberOrNull(lightSleep.value),
      remSleep: numberOrNull(remSleep.value),
      awakeSleep: numberOrNull(awakeSleep.value),
      sleepRespiratoryRateMin: numberOrNull(sleepRespiratoryRateMin.value),
      sleepRespiratoryRateMax: numberOrNull(sleepRespiratoryRateMax.value),
      sleepHeartRateMin: numberOrNull(sleepHeartRateMin.value),
      sleepHeartRateMax: numberOrNull(sleepHeartRateMax.value),
      sleepHours: numberOrNull(sleepHours.value),
      sleepQuality: Number(sleepQuality.value)
    };
    const metrics = computeSleepMetrics(candidate);
    const stageComplete = metrics.deep !== null &&
      metrics.light !== null &&
      metrics.rem !== null;
    if (stageComplete) {
      sleepHours.value = metrics.totalSleep.toFixed(1);
      candidate.sleepHours = metrics.totalSleep;
    }
    const quality = computeSleepQuality(candidate);
    const statusElements = {
      deep: $("deepSleepStatus"),
      light: $("lightSleepStatus"),
      rem: $("remSleepStatus"),
      awake: $("awakeSleepStatus")
    };
    Object.entries(statusElements).forEach(([key, element]) => {
      const status = metrics.statuses[key];
      element.textContent = status;
      element.className = status === "充足" || status === "正常"
        ? "is-good"
        : status === "未记录"
          ? "is-muted"
          : "is-watch";
    });
    $("sleepInBedPreview").textContent = metrics.inBed
      ? `${formatNumber(metrics.inBed, 1)} h`
      : "—";
    $("sleepEfficiencyPreview").textContent = metrics.efficiency === null
      ? "—"
      : `${formatNumber(metrics.efficiency, 1)}%`;
    $("sleepStageTotalPreview").textContent = metrics.hasStageDetails
      ? `${formatNumber(metrics.stageTotal, 1)} h`
      : "—";
    $("sleepDetailQuality").textContent = `${quality.score} / 100`;
    $("objectiveSleepScore").textContent = quality.score;
    const qualityPreview = $("sleepQualityPreview");
    qualityPreview.className = `sleep-quality-preview ${quality.className}`;
    const issues = [];
    if (metrics.statuses.deep === "偏少") issues.push("深睡偏少");
    if (metrics.statuses.rem === "偏少") issues.push("快速眼动偏少");
    if (metrics.statuses.awake === "偏多") issues.push("清醒时间偏多");
    if (metrics.respiratoryRate !== null && (metrics.respiratoryRate < 12 || metrics.respiratoryRate > 20)) {
      issues.push("呼吸率偏离常见范围");
    }
    if (metrics.respiratoryRateRange !== null && metrics.respiratoryRateRange > 6) {
      issues.push("呼吸率波动较大");
    }
    if (metrics.sleepHeartRate !== null && (metrics.sleepHeartRate < 40 || metrics.sleepHeartRate > 65)) {
      issues.push("睡眠心率偏离常见范围");
    }
    if (metrics.heartRateRange !== null && metrics.heartRateRange > 20) {
      issues.push("睡眠心率波动较大");
    }
    $("sleepQualityMessage").textContent = !quality.stageRecorded
      ? "睡眠分段未完整录入，当前阶段部分使用主观睡眠感估算"
      : issues.length
        ? `${quality.label}：${issues.join("、")}`
        : `${quality.label}：睡眠结构和生理指标处于常见参考范围`;
    return { metrics, quality };
  }

  function updateHealthPreview() {
    const sleepPreview = updateSleepDetailPreview();
    const candidate = {
      athlete: healthAthlete.value.trim(),
      date: healthDate.value,
      morningHr: Number(morningHr.value),
      restingHr: numberOrNull(restingHr.value),
      sleepHours: Number(sleepHours.value),
      sleepQuality: Number(sleepQuality.value),
      sleepOnset: sleepOnset.value,
      sleepWake: sleepWake.value,
      deepSleep: numberOrNull(deepSleep.value),
      lightSleep: numberOrNull(lightSleep.value),
      remSleep: numberOrNull(remSleep.value),
      awakeSleep: numberOrNull(awakeSleep.value),
      sleepRespiratoryRateMin: numberOrNull(sleepRespiratoryRateMin.value),
      sleepRespiratoryRateMax: numberOrNull(sleepRespiratoryRateMax.value),
      sleepHeartRateMin: numberOrNull(sleepHeartRateMin.value),
      sleepHeartRateMax: numberOrNull(sleepHeartRateMax.value),
      fatigue: Number(fatigue.value),
      soreness: Number(soreness.value),
      stress: Number(stress.value),
      mood: Number(mood.value)
    };
    const ready = candidate.athlete &&
      candidate.date &&
      candidate.morningHr > 0 &&
      candidate.sleepHours >= 0 &&
      sleepHours.value !== "";
    readinessPreview.className = "readiness-preview";
    if (!ready) {
      previewScore.textContent = "—";
      previewStatus.textContent = "等待输入";
      previewMessage.textContent = "填写晨脉、睡眠与体感后自动计算";
      previewBar.style.width = "0%";
      return;
    }
    const result = computeReadiness(candidate);
    readinessPreview.classList.add(result.className);
    previewScore.textContent = result.score;
    previewStatus.textContent = result.label;
    const morningText = result.baselineHr === null
      ? "晨脉建立基线中"
      : `晨脉${result.hrDelta > 0 ? "高" : result.hrDelta < 0 ? "低" : "持平"}基线 ${Math.abs(result.hrDelta).toFixed(1)} bpm`;
    const restingText = !candidate.restingHr
      ? ""
      : result.restingBaselineHr === null
        ? " · 静息心率建立基线中"
        : ` · 静息心率${result.restingHrDelta > 0 ? "高" : result.restingHrDelta < 0 ? "低" : "持平"}基线 ${Math.abs(result.restingHrDelta).toFixed(1)} bpm`;
    previewMessage.textContent = `睡眠质量 ${sleepPreview.quality.score} 分 · ${morningText}${restingText}`;
    previewBar.style.width = `${result.score}%`;
  }

  function validateHealthForm() {
    let valid = true;
    if (!healthAthlete.value.trim()) {
      setFieldError(healthAthlete, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(healthAthlete, "");
    }
    if (!healthDate.value) {
      setFieldError(healthDate, "请选择记录日期");
      valid = false;
    } else {
      setFieldError(healthDate, "");
    }
    const heartRate = Number(morningHr.value);
    if (!morningHr.value || heartRate < 30 || heartRate > 220) {
      setFieldError(morningHr, "请输入有效晨脉（30–220）");
      valid = false;
    } else {
      setFieldError(morningHr, "");
    }
    const dailyRestingHeartRate = numberOrNull(restingHr.value);
    if (
      dailyRestingHeartRate !== null &&
      (dailyRestingHeartRate < 30 || dailyRestingHeartRate > 220)
    ) {
      setFieldError(restingHr, "静息心率范围应为 30–220");
      valid = false;
    } else {
      setFieldError(restingHr, "");
    }
    const sleep = Number(sleepHours.value);
    if (sleepHours.value === "" || sleep < 0 || sleep > 24) {
      setFieldError(sleepHours, "请输入 0–24 小时睡眠");
      valid = false;
    } else {
      setFieldError(sleepHours, "");
    }
    const hasOnset = Boolean(sleepOnset.value);
    const hasWake = Boolean(sleepWake.value);
    if (hasOnset !== hasWake) {
      setFieldError(sleepOnset, hasOnset ? "" : "请同时填写入睡和醒来时间");
      setFieldError(sleepWake, hasWake ? "" : "请同时填写入睡和醒来时间");
      valid = false;
    } else {
      setFieldError(sleepOnset, "");
      setFieldError(sleepWake, "");
    }
    const stageInputs = [deepSleep, lightSleep, remSleep];
    const anyStage = stageInputs.some((input) => input.value !== "");
    if (anyStage) {
      let missingStage = false;
      stageInputs.forEach((input) => {
        if (input.value === "") {
          const status = input.closest(".sleep-stage-grid label")?.querySelector("small");
          if (status) {
            status.textContent = "请填写";
            status.className = "is-watch";
          }
          missingStage = true;
        }
      });
      if (missingStage) {
        valid = false;
      }
      const sleepMetrics = computeSleepMetrics({
        sleepOnset: sleepOnset.value,
        sleepWake: sleepWake.value,
        deepSleep: numberOrNull(deepSleep.value),
        lightSleep: numberOrNull(lightSleep.value),
        remSleep: numberOrNull(remSleep.value),
        awakeSleep: numberOrNull(awakeSleep.value),
        sleepHours: sleep
      });
      if (
        sleepMetrics.windowHours !== null &&
        sleepMetrics.hasStageDetails &&
        sleepMetrics.stageTotal + (sleepMetrics.awake || 0) > sleepMetrics.windowHours + 0.5
      ) {
        $("sleepQualityMessage").textContent = "各阶段时长与入睡—醒来时间窗不一致，请检查分段数据";
        valid = false;
      }
    }
    const respiratoryMin = numberOrNull(sleepRespiratoryRateMin.value);
    const respiratoryMax = numberOrNull(sleepRespiratoryRateMax.value);
    if ((respiratoryMin === null) !== (respiratoryMax === null)) {
      setFieldError(
        sleepRespiratoryRateMin,
        respiratoryMin === null ? "请填写下限" : ""
      );
      setFieldError(
        sleepRespiratoryRateMax,
        respiratoryMax === null ? "请填写上限" : ""
      );
      valid = false;
    } else if (
      respiratoryMin !== null &&
      respiratoryMax !== null &&
      (
        respiratoryMin < 6 ||
        respiratoryMax > 40 ||
        respiratoryMax < respiratoryMin
      )
    ) {
      setFieldError(sleepRespiratoryRateMin, "呼吸率范围应为 6–40 次/分");
      setFieldError(sleepRespiratoryRateMax, "上限应不低于下限");
      valid = false;
    } else {
      setFieldError(sleepRespiratoryRateMin, "");
      setFieldError(sleepRespiratoryRateMax, "");
    }
    const sleepHrMin = numberOrNull(sleepHeartRateMin.value);
    const sleepHrMax = numberOrNull(sleepHeartRateMax.value);
    if ((sleepHrMin === null) !== (sleepHrMax === null)) {
      setFieldError(sleepHeartRateMin, sleepHrMin === null ? "请填写下限" : "");
      setFieldError(sleepHeartRateMax, sleepHrMax === null ? "请填写上限" : "");
      valid = false;
    } else if (sleepHrMin !== null && sleepHrMax !== null && sleepHrMax <= sleepHrMin) {
      setFieldError(sleepHeartRateMax, "睡眠心率上限应高于下限");
      valid = false;
    } else {
      setFieldError(sleepHeartRateMin, "");
      setFieldError(sleepHeartRateMax, "");
    }
    const weight = numberOrNull(bodyWeight.value);
    if (weight !== null && (weight < 20 || weight > 250)) {
      setFieldError(bodyWeight, "体重范围应为 20–250 kg");
      valid = false;
    } else {
      setFieldError(bodyWeight, "");
    }
    return valid;
  }

  function resetHealthForm() {
    healthForm.reset();
    healthId.value = "";
    healthDate.value = localDateString(new Date());
    sleepQuality.value = "4";
    fatigue.value = "2";
    soreness.value = "2";
    stress.value = "2";
    mood.value = "4";
    healthFormTitle.textContent = "添加身体状态";
    healthSubmitLabel.textContent = "保存身体状态";
    cancelHealthEditBtn.hidden = true;
    clearFormErrors(healthForm);
    updateWellnessLabels();
    updateHealthPreview();
  }

  function handleHealthSubmit(event) {
    event.preventDefault();
    if (!validateHealthForm()) {
      return;
    }
    const athlete = healthAthlete.value.trim();
    const date = healthDate.value;
    const duplicate = healthRecords.find((record) =>
      record.athlete === athlete &&
      record.date === date &&
      record.id !== healthId.value
    );
    let id = healthId.value || makeId();
    if (duplicate) {
      const overwrite = window.confirm(`${athlete} 在 ${date} 已有身体状态记录，是否覆盖原记录？`);
      if (!overwrite) {
        return;
      }
      id = duplicate.id;
      healthRecords = healthRecords.filter((record) =>
        record.id !== duplicate.id && record.id !== healthId.value
      );
    }

    const record = {
      id,
      athlete,
      date,
      morningHr: Number(morningHr.value),
      restingHr: numberOrNull(restingHr.value),
      sleepHours: Number(Number(sleepHours.value).toFixed(1)),
      sleepQuality: Number(sleepQuality.value),
      sleepOnset: sleepOnset.value,
      sleepWake: sleepWake.value,
      deepSleep: numberOrNull(deepSleep.value),
      lightSleep: numberOrNull(lightSleep.value),
      remSleep: numberOrNull(remSleep.value),
      awakeSleep: numberOrNull(awakeSleep.value),
      sleepRespiratoryRateMin: numberOrNull(sleepRespiratoryRateMin.value),
      sleepRespiratoryRateMax: numberOrNull(sleepRespiratoryRateMax.value),
      sleepRespiratoryRate: (
        numberOrNull(sleepRespiratoryRateMin.value) !== null &&
        numberOrNull(sleepRespiratoryRateMax.value) !== null
      )
        ? (numberOrNull(sleepRespiratoryRateMin.value) + numberOrNull(sleepRespiratoryRateMax.value)) / 2
        : numberOrNull(sleepRespiratoryRateMin.value) ?? numberOrNull(sleepRespiratoryRateMax.value),
      sleepHeartRateMin: numberOrNull(sleepHeartRateMin.value),
      sleepHeartRateMax: numberOrNull(sleepHeartRateMax.value),
      fatigue: Number(fatigue.value),
      soreness: Number(soreness.value),
      stress: Number(stress.value),
      mood: Number(mood.value),
      bodyWeight: numberOrNull(bodyWeight.value),
      notes: healthNotes.value.trim()
    };
    record.sleepQualityScore = computeSleepQuality(record).score;

    const existingIndex = healthRecords.findIndex((item) => item.id === id);
    if (existingIndex >= 0) {
      healthRecords[existingIndex] = record;
      showToast("身体状态已更新");
    } else {
      healthRecords.push(record);
      showToast(duplicate ? "当天身体状态已覆盖" : "身体状态已保存");
    }
    saveCollection(STORAGE_KEYS.health, healthRecords);
    resetHealthForm();
    renderAll();
  }

  function editHealthRecord(id) {
    const record = healthRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    healthId.value = record.id;
    healthAthlete.value = record.athlete;
    healthDate.value = record.date;
    morningHr.value = record.morningHr;
    restingHr.value = record.restingHr ?? "";
    sleepHours.value = record.sleepHours;
    sleepQuality.value = record.sleepQuality || 3;
    sleepOnset.value = record.sleepOnset || "";
    sleepWake.value = record.sleepWake || "";
    deepSleep.value = record.deepSleep ?? "";
    lightSleep.value = record.lightSleep ?? "";
    remSleep.value = record.remSleep ?? "";
    awakeSleep.value = record.awakeSleep ?? "";
    sleepRespiratoryRateMin.value = record.sleepRespiratoryRateMin ??
      record.sleepRespiratoryRate ??
      "";
    sleepRespiratoryRateMax.value = record.sleepRespiratoryRateMax ??
      record.sleepRespiratoryRate ??
      "";
    sleepHeartRateMin.value = record.sleepHeartRateMin ?? "";
    sleepHeartRateMax.value = record.sleepHeartRateMax ?? "";
    fatigue.value = record.fatigue || 3;
    soreness.value = record.soreness || 3;
    stress.value = record.stress || 3;
    mood.value = record.mood || 3;
    bodyWeight.value = record.bodyWeight ?? "";
    healthNotes.value = record.notes || "";
    healthFormTitle.textContent = "编辑身体状态";
    healthSubmitLabel.textContent = "更新身体状态";
    cancelHealthEditBtn.hidden = false;
    updateWellnessLabels();
    updateHealthPreview();
    $("healthEntryPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deleteHealthRecord(id) {
    const record = healthRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 在 ${record.date} 的身体状态记录吗？`)) {
      return;
    }
    healthRecords = healthRecords.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.health, healthRecords);
    if (healthId.value === id) {
      resetHealthForm();
    }
    renderAll();
    showToast("身体状态记录已删除");
  }

  function filteredHealthRecords() {
    const query = healthSearch.value.trim().toLowerCase();
    const athlete = healthAthleteFilter.value;
    const filtered = healthRecords.filter((record) => {
      const matchesQuery = !query ||
        record.athlete.toLowerCase().includes(query) ||
        (record.notes || "").toLowerCase().includes(query);
      return matchesQuery && (athlete === "all" || record.athlete === athlete);
    });
    filtered.sort((a, b) => {
      if (healthSort.value === "date-asc") {
        return a.date.localeCompare(b.date);
      }
      if (healthSort.value === "score-desc") {
        return computeReadiness(b).score - computeReadiness(a).score || b.date.localeCompare(a.date);
      }
      if (healthSort.value === "score-asc") {
        return computeReadiness(a).score - computeReadiness(b).score || b.date.localeCompare(a.date);
      }
      return b.date.localeCompare(a.date);
    });
    return filtered;
  }

  function renderHealthOptions() {
    const athletes = [...new Set(healthRecords.map((record) => record.athlete))]
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
    setSelectOptions(
      healthAthleteFilter,
      athletes,
      { value: "all", label: "全部运动员" },
      healthAthleteFilter.value || "all"
    );
    const latestAthlete = [...healthRecords].sort((a, b) => b.date.localeCompare(a.date))[0]?.athlete;
    const selected = athletes.includes(healthChartAthlete.value)
      ? healthChartAthlete.value
      : latestAthlete || "";
    setSelectOptions(
      healthChartAthlete,
      athletes,
      athletes.length ? null : { value: "", label: "暂无运动员" },
      selected
    );
  }

  function renderHealthDashboard() {
    const athlete = healthChartAthlete.value;
    const records = healthRecords
      .filter((record) => record.athlete === athlete)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!records.length) {
      healthDashboard.hidden = true;
      return;
    }
    healthDashboard.hidden = false;

    const latest = records.at(-1);
    const latestInfo = computeReadiness(latest);
    const recentStart = daysAgoString(6);
    const recent = records.filter((record) => record.date >= recentStart);
    const recentScores = recent.map((record) => computeReadiness(record).score);
    const recentAverage = average(recentScores);
    const previousRecords = records.slice(0, -1);
    const previousAverage = average(previousRecords.slice(-14).map((record) => computeReadiness(record).score));
    const lastSevenScores = records.slice(-7).map((record) => computeReadiness(record).score);
    const variability = standardDeviation(lastSevenScores);
    const recentSleep = average(recent.map((record) => record.sleepHours));

    readinessGauge.style.setProperty("--score", latestInfo.score);
    readinessGauge.className = `readiness-gauge ${latestInfo.className}`;
    latestReadiness.textContent = latestInfo.score;
    readinessStatus.textContent = latestInfo.label;
    readinessStatus.className = `health-status-text ${latestInfo.className}`;

    let advice = latestInfo.advice;
    if (latestInfo.sleepQuality.score < 55) {
      advice += ` 最近一次综合睡眠质量仅 ${latestInfo.sleepQuality.score} 分，建议优先检查睡眠结构与恢复。`;
    }
    if (variability !== null && variability >= 10) {
      advice += " 最近 7 条记录的状态起伏较大，建议同步检查睡眠与训练负荷。";
    } else if (latestInfo.hrDelta >= 6) {
      advice += " 晨脉明显高于个人基线，请关注恢复情况。";
    }
    if (latestInfo.restingHrDelta >= 6) {
      advice += " 日常静息心率也高于个人基线，建议同步降低训练刺激并观察恢复。";
    }
    readinessAdvice.textContent = advice;
    latestHealthDate.textContent = formatFullDate(latest.date);
    latestHealthAthlete.textContent = latest.athlete;

    healthMetricAvg.textContent = recentAverage === null ? "—" : Math.round(recentAverage);
    if (recentAverage !== null && previousAverage !== null) {
      const change = Math.round(recentAverage - previousAverage);
      healthMetricAvgNote.textContent = change === 0
        ? "与前期基线持平"
        : `较前期基线 ${change > 0 ? "+" : ""}${change}`;
    } else {
      healthMetricAvgNote.textContent = `${recent.length} 条近期记录`;
    }

    healthMetricHr.textContent = `${latest.morningHr} / ${latest.restingHr ?? "—"}`;
    if (latestInfo.baselineHr === null) {
      healthMetricHrNote.textContent = "等待建立个人基线";
    } else {
      const delta = latestInfo.hrDelta;
      const morningNote = `晨脉基线 ${latestInfo.baselineHr.toFixed(1)} · ${delta > 0 ? "高" : delta < 0 ? "低" : "持平"} ${Math.abs(delta).toFixed(1)}`;
      const restingNote = latest.restingHr
        ? latestInfo.restingBaselineHr === null
          ? " · 静息基线建立中"
          : ` · 静息基线 ${latestInfo.restingBaselineHr.toFixed(1)}`
        : "";
      healthMetricHrNote.textContent = `${morningNote}${restingNote}`;
    }

    healthMetricSleep.textContent = recentSleep === null ? "—" : recentSleep.toFixed(1);
    const sleepDebt = recent.length ? recent.reduce((sum, record) => sum + Math.max(0, 8 - Number(record.sleepHours)), 0) : 0;
    healthMetricSleepNote.textContent = sleepDebt > 0
      ? `综合 ${latestInfo.sleepQuality.score} 分 · 缺口 ${sleepDebt.toFixed(1)} h`
      : `综合质量 ${latestInfo.sleepQuality.score} 分 · 时长充足`;

    if (variability === null) {
      healthMetricVariability.textContent = "—";
      healthMetricVariabilityNote.textContent = "至少需要两条记录";
    } else {
      const variabilityLevel = variability < 5 ? "较稳定" : variability < 10 ? "有波动" : "起伏明显";
      healthMetricVariability.textContent = variabilityLevel;
      healthMetricVariabilityNote.textContent = `标准差 ${variability.toFixed(1)} 分`;
    }
  }

  function renderHealthChart() {
    const athlete = healthChartAthlete.value;
    const points = healthRecords
      .filter((record) => record.athlete === athlete)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((record) => ({ ...record, readiness: computeReadiness(record) }));
    healthChart.innerHTML = "";
    if (!points.length) {
      return;
    }

    const width = 720;
    const height = 230;
    const padding = { top: 18, right: 27, bottom: 31, left: 45 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const xFor = points.length === 1
      ? () => padding.left + plotWidth / 2
      : (index) => padding.left + (plotWidth * index) / (points.length - 1);
    const yFor = (score) => padding.top + ((100 - score) / 100) * plotHeight;
    const grid = [];
    [0, 25, 50, 75, 100].forEach((score) => {
      const y = yFor(score);
      grid.push(`<line class="grid-line" x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}"/>`);
      grid.push(`<text class="axis-label" x="7" y="${y + 3}">${score}</text>`);
    });
    const bands = `
      <rect class="danger-band" x="${padding.left}" y="${yFor(55)}" width="${plotWidth}" height="${yFor(0) - yFor(55)}"/>
      <rect class="good-band" x="${padding.left}" y="${padding.top}" width="${plotWidth}" height="${yFor(70) - padding.top}"/>
    `;
    const plotted = points.map((record, index) => ({
      x: xFor(index),
      readinessY: yFor(record.readiness.score),
      sleepY: yFor(clamp((Number(record.sleepHours) / 10) * 100, 0, 100)),
      record
    }));
    const readinessPath = plotted.map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.readinessY.toFixed(2)}`
    ).join(" ");
    const sleepPath = plotted.map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.sleepY.toFixed(2)}`
    ).join(" ");
    const dots = plotted.map((point, index) => {
      const showLabel = points.length <= 9 || index === 0 || index === points.length - 1;
      const anchor = index < 2 ? "start" : index > points.length - 3 ? "end" : "middle";
      return `
        <circle class="readiness-dot" cx="${point.x}" cy="${point.readinessY}" r="4.3"><title>${escapeHtml(point.record.date)} · 状态分 ${point.record.readiness.score} · 睡眠 ${formatNumber(point.record.sleepHours, 1)}h · 晨脉 ${point.record.morningHr}</title></circle>
        <circle class="sleep-dot" cx="${point.x}" cy="${point.sleepY}" r="2.3"><title>${escapeHtml(point.record.date)} · 睡眠 ${formatNumber(point.record.sleepHours, 1)} 小时</title></circle>
        ${showLabel ? `<text class="chart-value" text-anchor="${anchor}" x="${point.x}" y="${Math.max(point.readinessY - 10, 12)}">${point.record.readiness.score}</text>` : ""}
        <text class="axis-label" text-anchor="${anchor}" x="${point.x}" y="${height - 8}">${escapeHtml(formatDate(point.record.date))}</text>
      `;
    }).join("");
    healthChart.insertAdjacentHTML("beforeend", `
      ${bands}
      ${grid.join("")}
      ${points.length > 1 ? `<path class="sleep-line" d="${sleepPath}"/><path class="readiness-line" d="${readinessPath}"/>` : ""}
      ${dots}
    `);
    markChartExtremes("healthChart", ".readiness-dot");
    healthChartNote.textContent = points.length > 1
      ? "红色区域偏低，右侧更容易观察状态回升"
      : "继续记录即可形成波动曲线";
  }

  function renderHealthRecords() {
    const filtered = filteredHealthRecords();
    const hasRecords = healthRecords.length > 0;
    const hasFiltered = filtered.length > 0;
    healthEmpty.hidden = hasRecords;
    healthFilteredEmpty.hidden = !hasRecords || hasFiltered;
    healthBody.innerHTML = "";
    healthMobile.innerHTML = "";
    $("healthRecordCount").textContent = `${filtered.length} 条结果`;
    if (!hasFiltered) {
      return;
    }

    filtered.forEach((record) => {
      const info = computeReadiness(record);
      const sleepStructure = info.sleepQuality.stageRecorded
        ? `深 ${formatNumber(record.deepSleep, 1)} · REM ${formatNumber(record.remSleep, 1)}`
        : record.bodyWeight
          ? `${formatNumber(record.bodyWeight, 1)} kg`
          : "";
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div></td>
        <td><span class="score-cell score-${info.className}" title="${escapeHtml(info.label)}">${info.score}</span></td>
        <td><span class="health-metric"><strong>${record.morningHr} / ${record.restingHr ?? "—"} <small>bpm</small></strong><small>晨脉 / 静息${info.baselineHr === null ? "" : ` · 基线 ${info.baselineHr.toFixed(1)}`}</small></span></td>
        <td><span class="health-metric"><strong>${formatNumber(info.sleepQuality.metrics.totalSleep, 1)} <small>h</small></strong><small>${escapeHtml(sleepStructure)}</small></span></td>
        <td><span class="health-metric"><strong>${info.sleepQuality.score} / 100</strong><small>${escapeHtml(info.sleepQuality.label)}${info.sleepQuality.metrics.respiratoryRate !== null ? ` · 呼吸 ${formatNumber(info.sleepQuality.metrics.respiratoryRateMin, 1)}–${formatNumber(info.sleepQuality.metrics.respiratoryRateMax, 1)}` : ""}</small></span></td>
        <td><span class="wellness-pair"><span>疲 ${record.fatigue}</span><span>酸 ${record.soreness}</span></span></td>
        <td><span class="wellness-pair"><span>压 ${record.stress}</span><span>绪 ${record.mood}</span></span></td>
        <td>${recordActions(record, "health")}</td>
      `;
      healthBody.appendChild(row);

      const card = document.createElement("article");
      card.className = "record-card";
      card.innerHTML = `
        <div class="record-card-top">
          <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))} · ${escapeHtml(info.label)}</small></div></div>
          ${recordActions(record, "health")}
        </div>
        <div class="record-card-main"><span class="health-status-text ${info.className}">${escapeHtml(info.label)}</span><span class="score-cell score-${info.className}">${info.score}</span></div>
        <div class="record-card-meta"><span>晨脉 ${record.morningHr} · 静息 ${record.restingHr ?? "—"} bpm</span><span>睡眠 ${formatNumber(record.sleepHours, 1)} h</span></div>
        <div class="health-card-details">
          <span>睡眠质量<strong>${info.sleepQuality.score}/100</strong></span>
          <span>疲劳<strong>${record.fatigue}/5</strong></span>
          <span>酸痛<strong>${record.soreness}/5</strong></span>
          <span>情绪<strong>${record.mood}/5</strong></span>
        </div>
        ${info.sleepQuality.stageRecorded ? `
          <div class="health-sleep-extra">
            <span>深睡<strong>${formatNumber(record.deepSleep, 1)}h</strong></span>
            <span>浅睡<strong>${formatNumber(record.lightSleep, 1)}h</strong></span>
            <span>REM<strong>${formatNumber(record.remSleep, 1)}h</strong></span>
            <span>清醒<strong>${formatNumber(record.awakeSleep || 0, 1)}h</strong></span>
          </div>
        ` : ""}
      `;
      healthMobile.appendChild(card);
    });
  }

  function renderHealth() {
    renderHealthOptions();
    renderHealthDashboard();
    renderHealthChart();
    renderHealthRecords();
  }

  function updatePlanIntensity() {
    const basis = planIntensityBasis.value;
    const value = numberOrNull(planIntensity.value);
    const isRpe = basis === "RPE" || basis === "主观标记";
    planIntensityUnit.textContent = isRpe ? "/10" : "%";
    planIntensity.max = isRpe ? "10" : "150";
    if (isRpe && value !== null && value > 10) {
      planIntensity.value = "8";
    }
    const currentValue = numberOrNull(planIntensity.value);
    if (currentValue === null) {
      calcPlanIntensity.textContent = "—";
    } else if (basis === "个人最佳百分比") {
      calcPlanIntensity.textContent = `${formatNumber(currentValue, 0)}% PB`;
    } else if (basis === "1RM百分比") {
      calcPlanIntensity.textContent = `${formatNumber(currentValue, 0)}% 1RM`;
    } else if (basis === "RPE") {
      calcPlanIntensity.textContent = `RPE ${formatNumber(currentValue, 0)}`;
    } else {
      calcPlanIntensity.textContent = `主观 ${formatNumber(currentValue, 0)} / 10`;
    }
    calcPlanIntensityNote.textContent = isRpe
      ? "RPE 和主观标记按 1–10 记录"
      : "百分比表示相对个人基准的训练负荷";
  }

  function validatePlanForm() {
    let valid = true;
    if (!planAthlete.value.trim()) {
      setFieldError(planAthlete, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(planAthlete, "");
    }
    if (!planDate.value) {
      setFieldError(planDate, "请选择计划日期");
      valid = false;
    } else {
      setFieldError(planDate, "");
    }
    if (!planTitle.value.trim()) {
      setFieldError(planTitle, "请输入训练主题");
      valid = false;
    } else {
      setFieldError(planTitle, "");
    }
    const intensity = numberOrNull(planIntensity.value);
    const max = planIntensityBasis.value === "RPE" || planIntensityBasis.value === "主观标记" ? 10 : 150;
    if (intensity === null || intensity < 1 || intensity > max) {
      setFieldError(planIntensity, `目标强度应为 1–${max}`);
      valid = false;
    } else {
      setFieldError(planIntensity, "");
    }
    return valid;
  }

  function resetPlanForm() {
    planForm.reset();
    planId.value = "";
    planDate.value = localDateString(new Date());
    planType.value = "短跑";
    planStatus.value = "待执行";
    planIntensityBasis.value = "个人最佳百分比";
    planIntensity.value = "90";
    planFormTitle.textContent = "添加训练计划";
    planSubmitLabel.textContent = "保存训练计划";
    cancelPlanEditBtn.hidden = true;
    clearFormErrors(planForm);
    updatePlanIntensity();
  }

  function handlePlanSubmit(event) {
    event.preventDefault();
    if (!validatePlanForm()) {
      return;
    }
    const existingIndex = planRecords.findIndex((record) => record.id === planId.value);
    const record = {
      id: planId.value || makeId(),
      athlete: planAthlete.value.trim(),
      date: planDate.value,
      type: planType.value,
      status: planStatus.value,
      title: planTitle.value.trim(),
      purpose: planPurpose.value.trim(),
      content: planContent.value.trim(),
      intensityBasis: planIntensityBasis.value,
      intensity: Number(planIntensity.value),
      notes: planNotes.value.trim()
    };
    if (existingIndex >= 0) {
      planRecords[existingIndex] = record;
      showToast("训练计划已更新");
    } else {
      planRecords.push(record);
      showToast("训练计划已保存");
    }
    saveCollection(STORAGE_KEYS.plan, planRecords);
    resetPlanForm();
    renderAll();
  }

  function editPlanRecord(id) {
    const record = planRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    planId.value = record.id;
    planAthlete.value = record.athlete;
    planDate.value = record.date;
    planType.value = record.type || "短跑";
    planStatus.value = record.status || "待执行";
    planTitle.value = record.title;
    planPurpose.value = record.purpose || "";
    planContent.value = record.content || "";
    planIntensityBasis.value = record.intensityBasis || "个人最佳百分比";
    planIntensity.value = record.intensity;
    planNotes.value = record.notes || "";
    planFormTitle.textContent = "编辑训练计划";
    planSubmitLabel.textContent = "更新训练计划";
    cancelPlanEditBtn.hidden = false;
    updatePlanIntensity();
    $("planEntryPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deletePlanRecord(id) {
    const record = planRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 在 ${record.date} 的训练计划吗？`)) {
      return;
    }
    planRecords = planRecords.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.plan, planRecords);
    if (planId.value === id) {
      resetPlanForm();
    }
    renderAll();
    showToast("训练计划已删除");
  }

  function filteredPlanRecords() {
    const query = planSearch.value.trim().toLowerCase();
    const type = planTypeFilter.value;
    const status = planStatusFilter.value;
    const filtered = planRecords.filter((record) => {
      const matchesQuery = !query ||
        record.athlete.toLowerCase().includes(query) ||
        record.title.toLowerCase().includes(query) ||
        (record.purpose || "").toLowerCase().includes(query) ||
        (record.content || "").toLowerCase().includes(query) ||
        (record.notes || "").toLowerCase().includes(query);
      return matchesQuery &&
        (type === "all" || record.type === type) &&
        (status === "all" || record.status === status);
    });
    filtered.sort((a, b) => {
      if (planSort.value === "date-desc") {
        return b.date.localeCompare(a.date) || a.athlete.localeCompare(b.athlete, "zh-CN");
      }
      return a.date.localeCompare(b.date) || a.athlete.localeCompare(b.athlete, "zh-CN");
    });
    return filtered;
  }

  function renderPlanMetrics() {
    const weekStart = startOfWeekString();
    const weekEnd = offsetDate(6);
    $("planMetricTotal").textContent = planRecords.length;
    $("planMetricWeek").textContent = planRecords.filter((record) =>
      record.date >= weekStart && record.date <= weekEnd
    ).length;
    $("planMetricOpen").textContent = planRecords.filter((record) =>
      record.status === "待执行" || record.status === "进行中"
    ).length;
    $("planMetricDone").textContent = planRecords.filter((record) => record.status === "已完成").length;
  }

  function planStatusClass(status) {
    if (status === "已完成") {
      return "done";
    }
    if (status === "进行中") {
      return "active";
    }
    if (status === "已调整") {
      return "adjusted";
    }
    if (status === "已取消") {
      return "cancelled";
    }
    return "pending";
  }

  function renderPlanRecords() {
    const filtered = filteredPlanRecords();
    const hasRecords = planRecords.length > 0;
    const hasFiltered = filtered.length > 0;
    planEmpty.hidden = hasRecords;
    planFilteredEmpty.hidden = !hasRecords || hasFiltered;
    planBody.innerHTML = "";
    planMobile.innerHTML = "";
    $("planRecordCount").textContent = `${filtered.length} 条结果`;
    if (!hasFiltered) {
      return;
    }

    filtered.forEach((record) => {
      const statusClass = planStatusClass(record.status);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div></td>
        <td><span class="event-pill">${escapeHtml(record.type || "综合")}</span></td>
        <td><div class="plan-content-cell"><strong>${escapeHtml(record.title)}</strong><small class="plan-purpose-line">目的：${escapeHtml(record.purpose || "未填写")}</small><small>${escapeHtml(record.content || "未填写详细安排")}</small></div></td>
        <td><span class="plan-intensity">${escapeHtml(planIntensityText(record))}</span></td>
        <td><span class="plan-status ${statusClass}">${escapeHtml(record.status || "待执行")}</span></td>
        <td>${recordActions(record, "plan")}</td>
      `;
      planBody.appendChild(row);

      const card = document.createElement("article");
      card.className = "record-card plan-card";
      card.innerHTML = `
        <div class="record-card-top">
          <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))} · ${escapeHtml(record.type || "综合")}</small></div></div>
          ${recordActions(record, "plan")}
        </div>
        <div class="record-card-main"><strong class="plan-card-title">${escapeHtml(record.title)}</strong><span class="plan-status ${statusClass}">${escapeHtml(record.status || "待执行")}</span></div>
        <p class="plan-card-purpose"><span>训练目的</span>${escapeHtml(record.purpose || "未填写")}</p>
        <p class="plan-card-content">${escapeHtml(record.content || "未填写详细安排")}</p>
        <div class="record-card-meta"><span>目标强度</span><strong class="plan-intensity">${escapeHtml(planIntensityText(record))}</strong></div>
      `;
      planMobile.appendChild(card);
    });
  }

  function renderPlan() {
    renderPlanMetrics();
    renderPlanRecords();
  }

  function selectedStrengthBaselineExercise() {
    return strengthBaselineExercise.value === "自定义"
      ? strengthBaselineCustomExercise.value.trim()
      : strengthBaselineExercise.value;
  }

  function updateStrengthBaselineCustomVisibility() {
    strengthBaselineCustomField.hidden = strengthBaselineExercise.value !== "自定义";
  }

  function updateStrengthBaselineCalculation() {
    const load = Number(strengthBaselineLoad.value);
    const reps = Number(strengthBaselineReps.value);
    const oneRm = calculateOneRepMax(load, reps);
    strengthBaselineE1rm.textContent = oneRm ? formatNumber(oneRm, 1) : "—";
  }

  function resetSprintBaselineForm() {
    sprintBaselineForm.reset();
    sprintBaselineId.value = "";
    sprintBaselineDate.value = localDateString(new Date());
    sprintBaselineDistance.value = "100";
    sprintBaselineSubmit.textContent = "保存最好成绩";
    cancelSprintBaselineEdit.hidden = true;
    clearFormErrors(sprintBaselineForm);
  }

  function resetStrengthBaselineForm() {
    strengthBaselineForm.reset();
    strengthBaselineId.value = "";
    strengthBaselineDate.value = localDateString(new Date());
    strengthBaselineExercise.value = "深蹲";
    strengthBaselineReps.value = "1";
    strengthBaselineSubmit.textContent = "保存最大重量";
    cancelStrengthBaselineEdit.hidden = true;
    strengthBaselineCustomField.hidden = true;
    clearFormErrors(strengthBaselineForm);
    updateStrengthBaselineCalculation();
  }

  function validateSprintBaselineForm() {
    let valid = true;
    if (!sprintBaselineAthlete.value.trim()) {
      setFieldError(sprintBaselineAthlete, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(sprintBaselineAthlete, "");
    }
    if (!sprintBaselineDate.value) {
      setFieldError(sprintBaselineDate, "请选择成绩日期");
      valid = false;
    } else {
      setFieldError(sprintBaselineDate, "");
    }
    if (!sprintBaselineTime.value || Number(sprintBaselineTime.value) <= 0) {
      setFieldError(sprintBaselineTime, "请输入有效最好成绩");
      valid = false;
    } else {
      setFieldError(sprintBaselineTime, "");
    }
    return valid;
  }

  function validateStrengthBaselineForm() {
    let valid = true;
    if (!strengthBaselineAthlete.value.trim()) {
      setFieldError(strengthBaselineAthlete, "请输入运动员姓名");
      valid = false;
    } else {
      setFieldError(strengthBaselineAthlete, "");
    }
    if (!strengthBaselineDate.value) {
      setFieldError(strengthBaselineDate, "请选择最大重量日期");
      valid = false;
    } else {
      setFieldError(strengthBaselineDate, "");
    }
    if (!selectedStrengthBaselineExercise()) {
      setFieldError(
        strengthBaselineExercise.value === "自定义"
          ? strengthBaselineCustomExercise
          : strengthBaselineExercise,
        "请选择或输入训练动作"
      );
      valid = false;
    } else {
      setFieldError(strengthBaselineExercise, "");
      setFieldError(strengthBaselineCustomExercise, "");
    }
    if (!strengthBaselineLoad.value || Number(strengthBaselineLoad.value) <= 0) {
      setFieldError(strengthBaselineLoad, "请输入有效最大重量");
      valid = false;
    } else {
      setFieldError(strengthBaselineLoad, "");
    }
    if (!strengthBaselineReps.value || Number(strengthBaselineReps.value) < 1) {
      setFieldError(strengthBaselineReps, "次数至少为 1");
      valid = false;
    } else {
      setFieldError(strengthBaselineReps, "");
    }
    return valid;
  }

  function handleSprintBaselineSubmit(event) {
    event.preventDefault();
    if (!validateSprintBaselineForm()) {
      return;
    }
    const existingIndex = sprintBenchmarks.findIndex((record) => record.id === sprintBaselineId.value);
    const record = {
      id: sprintBaselineId.value || makeId(),
      athlete: sprintBaselineAthlete.value.trim(),
      date: sprintBaselineDate.value,
      distance: Number(sprintBaselineDistance.value),
      time: Number(Number(sprintBaselineTime.value).toFixed(3)),
      sourceType: sprintBaselineSource.value,
      notes: sprintBaselineNotes.value.trim()
    };
    if (existingIndex >= 0) {
      sprintBenchmarks[existingIndex] = record;
      showToast("最好成绩已更新");
    } else {
      sprintBenchmarks.push(record);
      showToast("最好成绩已保存");
    }
    saveCollection(STORAGE_KEYS.sprintBenchmark, sprintBenchmarks);
    resetSprintBaselineForm();
    renderAll();
  }

  function handleStrengthBaselineSubmit(event) {
    event.preventDefault();
    if (!validateStrengthBaselineForm()) {
      return;
    }
    const existingIndex = strengthMaxRecords.findIndex((record) => record.id === strengthBaselineId.value);
    const record = {
      id: strengthBaselineId.value || makeId(),
      athlete: strengthBaselineAthlete.value.trim(),
      date: strengthBaselineDate.value,
      exercise: selectedStrengthBaselineExercise(),
      load: Number(strengthBaselineLoad.value),
      reps: Number(strengthBaselineReps.value),
      notes: strengthBaselineNotes.value.trim()
    };
    if (existingIndex >= 0) {
      strengthMaxRecords[existingIndex] = record;
      showToast("最大重量已更新");
    } else {
      strengthMaxRecords.push(record);
      showToast("最大重量已保存");
    }
    saveCollection(STORAGE_KEYS.strengthMax, strengthMaxRecords);
    resetStrengthBaselineForm();
    renderAll();
  }

  function editSprintBaseline(id) {
    const record = sprintBenchmarks.find((item) => item.id === id);
    if (!record) {
      return;
    }
    sprintBaselineId.value = record.id;
    sprintBaselineAthlete.value = record.athlete;
    sprintBaselineDate.value = record.date;
    sprintBaselineDistance.value = String(record.distance);
    sprintBaselineTime.value = record.time;
    sprintBaselineSource.value = record.sourceType || "比赛最好成绩";
    sprintBaselineNotes.value = record.notes || "";
    sprintBaselineSubmit.textContent = "更新最好成绩";
    cancelSprintBaselineEdit.hidden = false;
    $("moduleBaseline").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function editStrengthBaseline(id) {
    const record = strengthMaxRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    strengthBaselineId.value = record.id;
    strengthBaselineAthlete.value = record.athlete;
    strengthBaselineDate.value = record.date;
    const knownExercises = [...strengthBaselineExercise.options]
      .map((option) => option.value)
      .filter((value) => value !== "自定义");
    if (knownExercises.includes(record.exercise)) {
      strengthBaselineExercise.value = record.exercise;
      strengthBaselineCustomExercise.value = "";
    } else {
      strengthBaselineExercise.value = "自定义";
      strengthBaselineCustomExercise.value = record.exercise;
    }
    strengthBaselineLoad.value = record.load;
    strengthBaselineReps.value = record.reps;
    strengthBaselineNotes.value = record.notes || "";
    strengthBaselineSubmit.textContent = "更新最大重量";
    cancelStrengthBaselineEdit.hidden = false;
    updateStrengthBaselineCustomVisibility();
    updateStrengthBaselineCalculation();
    $("moduleBaseline").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function deleteSprintBaseline(id) {
    const record = sprintBenchmarks.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 的 ${record.distance} 米最好成绩吗？`)) {
      return;
    }
    sprintBenchmarks = sprintBenchmarks.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.sprintBenchmark, sprintBenchmarks);
    if (sprintBaselineId.value === id) {
      resetSprintBaselineForm();
    }
    renderAll();
    showToast("最好成绩已删除");
  }

  function deleteStrengthBaseline(id) {
    const record = strengthMaxRecords.find((item) => item.id === id);
    if (!record || !window.confirm(`确定删除 ${record.athlete} 的 ${record.exercise} 最大重量吗？`)) {
      return;
    }
    strengthMaxRecords = strengthMaxRecords.filter((item) => item.id !== id);
    saveCollection(STORAGE_KEYS.strengthMax, strengthMaxRecords);
    if (strengthBaselineId.value === id) {
      resetStrengthBaselineForm();
    }
    renderAll();
    showToast("最大重量已删除");
  }

  function baselineItemActions(record, type) {
    return recordActions(record, type);
  }

  function renderBaseline() {
    const sprintSorted = [...sprintBenchmarks].sort((a, b) =>
      a.athlete.localeCompare(b.athlete, "zh-CN") ||
      Number(a.distance) - Number(b.distance)
    );
    const strengthSorted = [...strengthMaxRecords].sort((a, b) =>
      a.athlete.localeCompare(b.athlete, "zh-CN") ||
      a.exercise.localeCompare(b.exercise, "zh-CN") ||
      strengthRecordOneRepMax(b) - strengthRecordOneRepMax(a)
    );
    $("sprintBaselineCount").textContent = `${sprintBenchmarks.length} 项`;
    $("strengthBaselineCount").textContent = `${strengthMaxRecords.length} 项`;
    sprintBaselineList.innerHTML = sprintSorted.length
      ? sprintSorted.map((record) => `
        <article class="baseline-item">
          <div class="baseline-item-top">
            <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div>
            ${baselineItemActions(record, "sprintBaseline")}
          </div>
          <div class="baseline-item-main"><span class="event-pill">${record.distance} M</span><strong>${formatNumber(record.time, 3)}<small> s</small></strong><i>${escapeHtml(record.sourceType || "最好成绩")}</i></div>
          ${record.notes ? `<p>${escapeHtml(record.notes)}</p>` : ""}
        </article>
      `).join("")
      : '<p class="baseline-empty">还没有单独录入短跑最好成绩。</p>';

    strengthBaselineList.innerHTML = strengthSorted.length
      ? strengthSorted.map((record) => {
        const oneRm = calculateOneRepMax(record.load, record.reps);
        return `
          <article class="baseline-item">
            <div class="baseline-item-top">
              <div class="athlete-cell"><span class="athlete-avatar">${escapeHtml(initials(record.athlete))}</span><div><strong>${escapeHtml(record.athlete)}</strong><small>${escapeHtml(formatFullDate(record.date))}</small></div></div>
              ${baselineItemActions(record, "strengthBaseline")}
            </div>
            <div class="baseline-item-main"><span class="event-pill">${escapeHtml(record.exercise)}</span><strong>${formatNumber(record.load, 1)}<small> kg × ${record.reps}</small></strong><i>1RM ${formatNumber(oneRm, 1)} kg</i></div>
            ${record.notes ? `<p>${escapeHtml(record.notes)}</p>` : ""}
          </article>
        `;
      }).join("")
      : '<p class="baseline-empty">还没有单独录入力量最大重量。</p>';
  }

  function renderArchiveTransfer() {
    const baselineCount = sprintBenchmarks.length + strengthMaxRecords.length;
    const total = sprintRecords.length +
      strengthRecords.length +
      healthRecords.length +
      planRecords.length +
      baselineCount;
    archiveSprintCount.textContent = String(sprintRecords.length);
    archiveStrengthCount.textContent = String(strengthRecords.length);
    archiveHealthCount.textContent = String(healthRecords.length);
    archivePlanCount.textContent = String(planRecords.length);
    archiveBaselineCount.textContent = String(baselineCount);
    archiveTotalCount.textContent = `${total} 项数据`;
    const lastBackup = localStorage.getItem(LAST_ARCHIVE_BACKUP_KEY);
    archiveLastBackup.textContent = lastBackup
      ? `最近一次完整档案下载：${new Date(lastBackup).toLocaleString("zh-CN")}`
      : "还没有下载过完整档案。";
  }

  function monthString(date) {
    const value = date instanceof Date ? date : new Date(date);
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;
  }

  function shiftMonth(value, offset) {
    const [year, month] = value.split("-").map(Number);
    const date = new Date(year, month - 1 + offset, 1);
    return monthString(date);
  }

  function summaryRecordMatchesAthlete(record) {
    const athlete = summaryAthleteFilter.value || "all";
    return athlete === "all" || record.athlete === athlete;
  }

  function recordsOnDate(records, date) {
    return records.filter((record) => record.date === date && summaryRecordMatchesAthlete(record));
  }

  function ensureSummaryStateDefaults() {
    const today = localDateString(new Date());
    if (!summaryDate.value) {
      summaryDate.value = today;
    }
    if (!summaryMonth.value) {
      summaryMonth.value = summaryDate.value.slice(0, 7);
    }
  }

  function calculateDailyTrainingLoad(sprintDay, strengthDay, healthDay) {
    const sprintComponents = sprintDay.map((record) => {
      if (isIntervalSprint(record)) {
        const analysis = sprintIntervalAnalysis(record);
        return clamp(8 + analysis.loadScore * 0.4, 0, 50);
      }
      const intensity = clamp(Number(calculateSprintIntensity(record).percent) || 0, 0, 150) / 100;
      const rpe = clamp(Number(record.rpe) || 5, 1, 10);
      return 8 + rpe * intensity * 2.5;
    });
    const sprintLoad = Math.min(50, sprintComponents.reduce((sum, value) => sum + value, 0));
    const strengthVolume = strengthDay.reduce((sum, record) =>
      sum + strengthRecordVolume(record), 0
    );
    const bodyWeight = average(healthDay.map((record) => record.bodyWeight)) || 70;
    const strengthIntensity = average(
      strengthDay.map((record) => calculateStrengthIntensity(record).percent)
    ) || 70;
    const strengthRpe = average(strengthDay.map((record) => record.rpe)) || 6;
    const relativeTonnage = strengthVolume / Math.max(bodyWeight, 1);
    const strengthLoad = strengthVolume
      ? clamp(
        Math.sqrt(relativeTonnage / 10) *
        (strengthIntensity / 100) *
        (strengthRpe / 7) *
        38,
        0,
        65
      )
      : 0;
    const score = Math.round(clamp(sprintLoad + strengthLoad, 0, 100));
    const rpeValues = [
      ...sprintDay.map((record) => record.rpe),
      ...strengthDay.map((record) => record.rpe)
    ].filter((value) => Number.isFinite(Number(value)));
    return {
      score,
      sprintLoad,
      strengthLoad,
      strengthVolume,
      averageRpe: average(rpeValues),
      bodyWeight,
      hasTraining: sprintDay.length + strengthDay.length > 0
    };
  }

  function planTargetPercent(record) {
    const value = clamp(Number(record.intensity) || 0, 0, 150);
    if (record.intensityBasis === "RPE" || record.intensityBasis === "主观标记") {
      return clamp(value * 10, 0, 100);
    }
    return value;
  }

  function calculatePlannedTrainingLoad(planDay) {
    const activePlans = planDay.filter((record) => record.status !== "已取消");
    if (!activePlans.length) {
      return null;
    }
    const typeWeight = {
      "短跑": 1,
      "力量": 1,
      "综合": 1.08,
      "恢复": 0.38
    };
    const targets = activePlans.map((record) =>
      planTargetPercent(record) * (typeWeight[record.type] || 1)
    );
    const peak = Math.max(...targets);
    const score = Math.round(clamp(peak + Math.max(0, targets.length - 1) * 4, 0, 100));
    const typeNames = [...new Set(activePlans.map((record) => record.type || "综合"))];
    return {
      score,
      plans: activePlans,
      averageTarget: average(targets),
      typeNames,
      hasRecoveryPlan: activePlans.every((record) => record.type === "恢复")
    };
  }

  function actualTrainingIntensity(sprintDay, strengthDay) {
    const intensityValues = [
      ...sprintDay.map((record) =>
        isIntervalSprint(record)
          ? sprintIntervalAnalysis(record)?.averageIntensity
          : calculateSprintIntensity(record).percent
      ),
      ...strengthDay.map((record) => calculateStrengthIntensity(record).percent)
    ]
      .filter((value) => Number.isFinite(Number(value)))
      .map((value) => clamp(Number(value), 0, 150));
    return average(intensityValues);
  }

  function calculatePlanAdjustedDailyLoad(
    actualLoad,
    plannedLoad,
    sprintDay,
    strengthDay,
    planDay
  ) {
    const actualScore = actualLoad?.hasTraining ? Number(actualLoad.score) : null;
    const plannedScore = plannedLoad ? Number(plannedLoad.score) : null;
    if (plannedScore !== null && actualScore !== null) {
      const completedIntensity = actualTrainingIntensity(sprintDay, strengthDay);
      const plannedIntensity = average(
        planDay
          .filter((record) => record.status !== "已取消")
          .map(planTargetPercent)
      );
      const intensityRatio = completedIntensity !== null && plannedIntensity
        ? completedIntensity / plannedIntensity
        : 1;
      const adjustmentFactor = clamp(
        0.75 + 0.25 * intensityRatio,
        0.85,
        1.05
      );
      const score = Math.round(clamp(plannedScore * adjustmentFactor, 0, 95));
      return {
        score,
        plannedScore,
        actualScore,
        completedIntensity,
        plannedIntensity,
        adjustmentPercent: Math.round((adjustmentFactor - 1) * 1000) / 10,
        source: "plan-adjusted"
      };
    }
    if (plannedScore !== null) {
      return {
        score: Math.round(plannedScore),
        plannedScore,
        actualScore: null,
        completedIntensity: null,
        plannedIntensity: average(
          planDay
            .filter((record) => record.status !== "已取消")
            .map(planTargetPercent)
        ),
        adjustmentPercent: 0,
        source: "plan-only"
      };
    }
    if (actualScore !== null) {
      return {
        score: Math.round(actualScore),
        plannedScore: null,
        actualScore,
        completedIntensity: actualTrainingIntensity(sprintDay, strengthDay),
        plannedIntensity: null,
        adjustmentPercent: 0,
        source: "actual-only"
      };
    }
    return {
      score: null,
      plannedScore: null,
      actualScore: null,
      completedIntensity: null,
      plannedIntensity: null,
      adjustmentPercent: 0,
      source: "none"
    };
  }

  function healthSnapshot(healthDay) {
    if (!healthDay.length) {
      return null;
    }
    const sleep = average(healthDay.map((record) => record.sleepHours));
    const fatigueValue = average(healthDay.map((record) => record.fatigue));
    const sorenessValue = average(healthDay.map((record) => record.soreness));
    const stressValue = average(healthDay.map((record) => record.stress));
    const moodValue = average(healthDay.map((record) => record.mood));
    const sleepQualityAverage = average(healthDay.map((record) =>
      computeSleepQuality(record).score
    ));
    const factors = [];
    if (sleep !== null && sleep < 6.5) {
      factors.push(`睡眠仅 ${formatNumber(sleep, 1)} 小时`);
    }
    if (fatigueValue !== null && fatigueValue >= 4) {
      factors.push(`疲劳 ${formatNumber(fatigueValue, 1)}/5`);
    }
    if (sorenessValue !== null && sorenessValue >= 4) {
      factors.push(`酸痛 ${formatNumber(sorenessValue, 1)}/5`);
    }
    if (stressValue !== null && stressValue >= 4) {
      factors.push(`压力 ${formatNumber(stressValue, 1)}/5`);
    }
    if (moodValue !== null && moodValue <= 2) {
      factors.push(`情绪 ${formatNumber(moodValue, 1)}/5`);
    }
    if (sleepQualityAverage !== null && sleepQualityAverage < 55) {
      factors.push(`综合睡眠质量 ${Math.round(sleepQualityAverage)} 分`);
    }
    return {
      sleep,
      sleepQuality: sleepQualityAverage,
      fatigue: fatigueValue,
      soreness: sorenessValue,
      factors
    };
  }

  function loadInfo(score) {
    if (score >= 85) {
      return { className: "very-high", label: "很高负荷" };
    }
    if (score >= 65) {
      return { className: "high", label: "高负荷" };
    }
    if (score >= 35) {
      return { className: "moderate", label: "中等负荷" };
    }
    if (score > 0) {
      return { className: "low", label: "低负荷" };
    }
    return { className: "none", label: "无训练" };
  }

  function dailyAdvice(load, plannedLoad, readiness, sprintDay, strengthDay, planDay, healthDay) {
    const trainingCount = sprintDay.length + strengthDay.length;
    const readinessScore = readiness ? readiness.score : null;
    const snapshot = healthSnapshot(healthDay);
    const healthFactors = snapshot?.factors.length ? snapshot.factors.join("、") : "";
    if (!trainingCount && !planDay.length && !healthDay.length) {
      return {
        title: "当天暂无记录",
        text: "添加训练计划、短跑、力量或身体状态记录后，系统会自动汇总训练量并给出调整建议。"
      };
    }
    if (!trainingCount && plannedLoad) {
      const planTypes = plannedLoad.typeNames.join("、");
      if (readinessScore === null) {
        return {
          title: "已按训练计划评估当天负荷",
          text: `当天未录入短跑或力量完成情况，这不代表没有训练；系统以 ${planTypes} 计划的目标强度为主计算负荷 ${plannedLoad.score} 分。当前缺少身体状态数据，建议补录晨脉、睡眠、疲劳和酸痛后再决定是否调整计划。`
        };
      }
      if (plannedLoad.hasRecoveryPlan) {
        return {
          title: "恢复计划与身体数据已纳入分析",
          text: `当天计划以恢复为主，目标负荷约 ${plannedLoad.score} 分，身体状态为 ${readinessScore} 分${healthFactors ? `，主要信号是${healthFactors}` : ""}。保持低强度活动、活动度和放松即可；若疲劳或酸痛持续偏高，不必额外增加训练内容。`
        };
      }
      if (plannedLoad.score >= 85 && readinessScore < 60) {
        return {
          title: "计划强度偏高且恢复不足，建议减量",
          text: `计划目标负荷约 ${plannedLoad.score} 分，但身体状态仅 ${readinessScore} 分${healthFactors ? `，${healthFactors}` : ""}。建议将计划总量降低 20%–40%，减少高强度冲刺或最大力量组，保留技术和热身内容；若疲劳、酸痛或晨脉继续升高，可改为恢复日。`
        };
      }
      if (readinessScore < 55) {
        return {
          title: "身体恢复偏低，计划需要降级",
          text: `计划目标负荷约 ${plannedLoad.score} 分，身体状态为 ${readinessScore} 分${healthFactors ? `，${healthFactors}` : ""}。建议取消当天的高强度部分，改为低强度技术、活动度或主动恢复，并把原主课顺延到恢复改善后。`
        };
      }
      if (plannedLoad.score >= 85) {
        return {
          title: "计划负荷较高，状态允许但需控制补充量",
          text: `计划目标负荷约 ${plannedLoad.score} 分，身体状态为 ${readinessScore} 分。可以保留主要训练目的，但建议不额外增加组数，减少高冲击辅助内容，并在训练后记录实际完成量和 RPE 供后续对比。`
        };
      }
      if (plannedLoad.score >= 65) {
        return {
          title: "计划负荷适中偏高，可按状态执行",
          text: `计划目标负荷约 ${plannedLoad.score} 分，身体状态为 ${readinessScore} 分。可按计划推进，但训练中若动作速度下降、疲劳快速上升或酸痛明显，应减少后两组强度，不必为了完成数量硬撑。`
        };
      }
      return {
        title: "计划负荷较低，可结合状态完成",
        text: `计划目标负荷约 ${plannedLoad.score} 分，身体状态为 ${readinessScore} 分。当前安排偏轻，可按计划完成；若身体反馈良好且有明确训练目的，可适度增加一组主项，但不建议临时把强度大幅提高。`
      };
    }
    if (!trainingCount && planDay.length && !healthDay.length) {
      return {
        title: "当天计划已取消或无需执行",
        text: "当天只有已取消计划，没有有效训练目标或身体状态数据，因此不计算训练负荷。如果仍进行了其他训练，请补充对应记录后再分析。"
      };
    }
    if (!trainingCount && healthDay.length) {
      if (readinessScore < 55) {
        return {
          title: "仅根据身体状态分析：优先恢复",
          text: `当天没有短跑或力量训练，但身体状态只有 ${readinessScore} 分${healthFactors ? `，${healthFactors}` : ""}。因此不能把当天视为高负荷日。下一次训练建议先做低强度热身测试，若疲劳、酸痛和晨脉没有改善，继续以睡眠、补水和主动恢复为主。`
        };
      }
      if (readinessScore < 70) {
        return {
          title: "仅根据身体状态分析：恢复尚未充分",
          text: `当天没有实际训练，身体状态为 ${readinessScore} 分${healthFactors ? `，${healthFactors}` : ""}。下一次训练可保留技术或低强度力量内容，高强度冲刺和最大力量建议谨慎安排，并观察训练前热身后的身体反应。`
        };
      }
      return {
        title: "仅根据身体状态分析：恢复情况良好",
        text: `当天没有短跑或力量训练，身体状态为 ${readinessScore} 分。若这是主动恢复日，无需额外补练；若准备安排下一次训练，可恢复正常热身和主课，但仍需根据当天睡眠、酸痛和晨脉决定最终强度。`
      };
    }
    if (trainingCount && readinessScore === null) {
      return {
        title: "建议补录身体状态",
        text: `当天训练负荷估算为 ${load.score} 分，但缺少晨脉、睡眠和主观身体反馈。建议补录身体状态后再决定下一次训练是否加减量。`
      };
    }
    if (load.score >= 85 && readinessScore < 60) {
      return {
        title: "高负荷叠加低恢复，建议主动减载",
        text: `训练负荷约 ${load.score} 分，而身体状态只有 ${readinessScore} 分。下一次训练建议减少 20%–40% 的总量，降低高强度冲刺或最大力量组数，优先补足睡眠、碳水和恢复。`
      };
    }
    if (load.score >= 85) {
      return {
        title: "当天负荷较高，下一次训练控制补充量",
        text: `训练负荷约 ${load.score} 分。若身体状态尚可，下一次可保留主要训练目标，但建议减少辅助训练和高冲击内容，并观察晨脉、腿部酸痛和主观疲劳是否持续升高。`
      };
    }
    if (readinessScore !== null && readinessScore < 55) {
      return {
        title: "恢复偏低，建议降低训练刺激",
        text: `当天状态分为 ${readinessScore} 分。即使训练量不高，也建议把下一次高强度训练改为技术、活动度或低强度恢复，连续两天恢复偏低时应主动减量。`
      };
    }
    if (load.score >= 65) {
      return {
        title: "训练刺激充分，安排恢复窗口",
        text: `训练负荷约 ${load.score} 分，属于高负荷范围。建议下一次训练前保留至少一段恢复时间，减少重复高强度刺激，并根据睡眠、晨脉和腿部疲劳决定是否维持原计划。`
      };
    }
    if (load.score >= 35) {
      return {
        title: "负荷适中，可按状态推进",
        text: `训练负荷约 ${load.score} 分，身体状态为 ${readinessScore} 分。可按原计划推进，但高强度内容前先完成充分热身，并避免在疲劳明显累积时临时增加组数。`
      };
    }
    return {
      title: "负荷较低，可结合状态适度补充",
      text: `训练负荷约 ${load.score} 分。若身体状态良好且没有连续高负荷积累，下一次训练可适度增加一组主项或小幅提高强度；若主观疲劳仍高，则继续以恢复为主。`
    };
  }

  function renderSummaryAthleteOptions() {
    const athletes = getAllAthletes();
    const current = summaryAthleteFilter.value || "all";
    setSelectOptions(
      summaryAthleteFilter,
      athletes,
      { value: "all", label: "全部运动员" },
      current
    );
    if (current !== "all" && !athletes.includes(current)) {
      summaryAthleteFilter.value = "all";
    }
  }

  function filteredMonthRecords(records, monthValue) {
    return records.filter((record) =>
      record.date.startsWith(monthValue) && summaryRecordMatchesAthlete(record)
    );
  }

  function renderSummaryMetrics() {
    const monthValue = summaryMonth.value;
    const monthPlans = filteredMonthRecords(planRecords, monthValue)
      .filter((record) => record.status !== "已取消");
    const monthHealth = filteredMonthRecords(healthRecords, monthValue);
    const trainingDays = new Set([
      ...filteredMonthRecords(sprintRecords, monthValue).map((record) => record.date),
      ...filteredMonthRecords(strengthRecords, monthValue).map((record) => record.date)
    ]);
    const loadDays = new Set([
      ...trainingDays,
      ...monthPlans.map((record) => record.date)
    ]);
    const readinessAverage = average(monthHealth.map((record) => computeReadiness(record).score));
    let highLoadDays = 0;
    for (const date of loadDays) {
      const load = calculateDailyTrainingLoad(
        recordsOnDate(sprintRecords, date),
        recordsOnDate(strengthRecords, date),
        recordsOnDate(healthRecords, date)
      );
      const plannedLoad = calculatePlannedTrainingLoad(recordsOnDate(planRecords, date));
      const sprintDay = recordsOnDate(sprintRecords, date);
      const strengthDay = recordsOnDate(strengthRecords, date);
      const planDay = recordsOnDate(planRecords, date);
      const combinedLoad = calculatePlanAdjustedDailyLoad(
        load,
        plannedLoad,
        sprintDay,
        strengthDay,
        planDay
      );
      if (combinedLoad.score !== null && combinedLoad.score >= 75) {
        highLoadDays += 1;
      }
    }
    $("summaryMetricPlanned").textContent = monthPlans.length;
    $("summaryMetricDays").textContent = trainingDays.size;
    $("summaryMetricReadiness").textContent = readinessAverage === null ? "—" : Math.round(readinessAverage);
    $("summaryMetricHighLoad").textContent = highLoadDays;
  }

  function renderSummaryCalendar() {
    const monthValue = summaryMonth.value;
    const [year, month] = monthValue.split("-").map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const leadingDays = (firstDay.getDay() + 6) % 7;
    const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
    const cells = [];
    for (let index = 0; index < totalCells; index += 1) {
      const dayNumber = index - leadingDays + 1;
      if (dayNumber < 1 || dayNumber > daysInMonth) {
        cells.push('<div class="summary-day is-empty" role="gridcell" aria-hidden="true"></div>');
        continue;
      }
      const date = `${monthValue}-${String(dayNumber).padStart(2, "0")}`;
      const sprintDay = recordsOnDate(sprintRecords, date);
      const strengthDay = recordsOnDate(strengthRecords, date);
      const healthDay = recordsOnDate(healthRecords, date);
      const planDay = recordsOnDate(planRecords, date);
      const readinessScores = healthDay.map((record) => computeReadiness(record).score);
      const readiness = average(readinessScores);
      const readinessCategory = readiness === null ? "" : getReadinessInfo(readiness).className;
      const load = calculateDailyTrainingLoad(sprintDay, strengthDay, healthDay);
      const plannedLoad = calculatePlannedTrainingLoad(planDay);
      const combinedLoad = calculatePlanAdjustedDailyLoad(
        load,
        plannedLoad,
        sprintDay,
        strengthDay,
        planDay
      );
      const isSelected = date === summaryDate.value;
      const today = date === localDateString(new Date());
      const marks = [
        planDay.length ? '<i class="plan" title="训练计划"></i>' : "",
        sprintDay.length ? '<i class="sprint" title="短跑记录"></i>' : "",
        strengthDay.length ? '<i class="strength" title="力量记录"></i>' : "",
        healthDay.length ? '<i class="health" title="身体状态"></i>' : ""
      ].join("");
      const detailParts = [];
      if (readiness !== null) {
        detailParts.push(`状态 ${Math.round(readiness)}`);
      }
      if (combinedLoad.score !== null) {
        const loadLabel = combinedLoad.source === "plan-adjusted"
          ? "计划修正"
          : combinedLoad.source === "plan-only"
            ? "计划负荷"
            : "实际负荷";
        detailParts.push(`${loadLabel} ${combinedLoad.score}`);
      }
      cells.push(`
        <button class="summary-day ${isSelected ? "is-selected" : ""} ${today ? "is-today" : ""} ${readinessCategory ? `state-${readinessCategory}` : ""}" type="button" role="gridcell" data-date="${date}" aria-label="${date}${detailParts.length ? `，${detailParts.join("，")}` : ""}">
          <span class="summary-day-number">${dayNumber}</span>
          <span class="summary-day-marks">${marks}</span>
          <small>${detailParts.join(" · ")}</small>
        </button>
      `);
    }
    summaryCalendar.innerHTML = cells.join("");
  }

  function dailyListItem(title, meta, body) {
    return `
      <article class="daily-list-item">
        <div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(meta)}</small></div>
        ${body ? `<p>${escapeHtml(body)}</p>` : ""}
      </article>
    `;
  }

  function renderDailySummary() {
    const date = summaryDate.value;
    const sprintDay = recordsOnDate(sprintRecords, date);
    const strengthDay = recordsOnDate(strengthRecords, date);
    const healthDay = recordsOnDate(healthRecords, date);
    const planDay = recordsOnDate(planRecords, date);
    const load = calculateDailyTrainingLoad(sprintDay, strengthDay, healthDay);
    const plannedLoad = calculatePlannedTrainingLoad(planDay);
    const combinedLoad = calculatePlanAdjustedDailyLoad(
      load,
      plannedLoad,
      sprintDay,
      strengthDay,
      planDay
    );
    const readinessData = healthDay.map((record) => ({
      record,
      readiness: computeReadiness(record)
    }));
    const readinessAverage = average(readinessData.map((item) => item.readiness.score));
    const loadState = loadInfo(combinedLoad.score ?? 0);
    const readinessInfo = readinessAverage === null ? null : getReadinessInfo(readinessAverage);
    const athleteName = summaryAthleteFilter.value === "all"
      ? "全部运动员"
      : summaryAthleteFilter.value;

    summarySelectedDate.textContent = `${formatFullDate(date)} · ${athleteName}`;
    summaryDayState.textContent = planDay.length || load.hasTraining || healthDay.length
      ? `${planDay.length} 项计划 · ${sprintDay.length} 条短跑 · ${strengthDay.length} 条力量`
      : "当天暂无计划或记录";
    dailyLoadTitle.textContent = combinedLoad.source === "plan-adjusted"
      ? "计划主负荷 + 完成度修正"
      : combinedLoad.source === "plan-only"
        ? "计划目标负荷"
        : combinedLoad.source === "actual-only"
          ? "实际训练负荷"
          : "训练负荷";
    dailyLoadValue.textContent = combinedLoad.score === null ? "—" : String(combinedLoad.score);
    dailyLoadLabel.textContent = combinedLoad.source === "plan-adjusted"
      ? `计划修正 · ${loadState.label}`
      : combinedLoad.source === "plan-only"
        ? `计划${loadState.label}`
        : combinedLoad.source === "actual-only"
          ? loadState.label
          : "无训练";
    dailyLoadBar.style.width = `${combinedLoad.score ?? 0}%`;
    dailyLoadBar.className = loadState.className;
    dailyReadinessValue.textContent = readinessAverage === null ? "—" : String(Math.round(readinessAverage));
    dailyReadinessLabel.textContent = readinessInfo ? readinessInfo.label : "未记录";
    dailySprintMetric.textContent = `${sprintDay.length} 条`;
    dailyStrengthMetric.textContent = `${formatInteger(load.strengthVolume)} kg`;
    dailyRpeMetric.textContent = load.averageRpe === null ? "—" : formatNumber(load.averageRpe, 1);
    const recordedWeight = average(healthDay.map((record) => record.bodyWeight));
    dailyLoadNote.textContent = combinedLoad.source === "plan-adjusted"
      ? `计划主负荷 ${combinedLoad.plannedScore} 分；实际完成平均强度 ${formatNumber(combinedLoad.completedIntensity, 1)}%，计划目标强度 ${formatNumber(combinedLoad.plannedIntensity, 1)}%，完成度修正 ${combinedLoad.adjustmentPercent > 0 ? "+" : ""}${formatNumber(combinedLoad.adjustmentPercent, 1)}%，综合负荷 ${combinedLoad.score} 分。`
      : load.hasTraining
        ? `实际训练负荷由短跑强度与 RPE、力量容量、估算 1RM 和体重综合估算；${recordedWeight === null ? "当天未记录体重，暂按 70.0 kg" : `当天体重 ${formatNumber(load.bodyWeight, 1)} kg`}。`
      : plannedLoad
        ? `当天未录入短跑或力量完成情况，不代表没有训练；负荷仍以 ${plannedLoad.typeNames.join("、")} 计划的目标强度为主体计算。`
        : "当天没有实际短跑或力量记录，也没有可估算目标强度的训练计划；系统仍会根据身体状态给出恢复与下一次训练建议。";

    dailyPlanList.innerHTML = planDay.length
      ? planDay.map((record) => dailyListItem(
        record.title,
        `${record.type || "综合"} · ${record.status || "待执行"} · ${planIntensityText(record)}`,
        `训练目的：${record.purpose || "未填写"}${record.content ? `；安排：${record.content}` : ""}`
      )).join("")
      : '<p class="daily-list-empty">当天没有训练计划</p>';

    const trainingItems = [
      ...sprintDay.map((record) => {
        if (isIntervalSprint(record)) {
          const analysis = sprintIntervalAnalysis(record);
          return dailyListItem(
            `速度耐力 · ${analysis.reps} 组 / ${analysis.groupCount} 大组 · ${formatInteger(analysis.totalDistance)} 米`,
            `平均强度 ${formatNumber(analysis.averageIntensity, 1)}% · 整体 ${analysis.overallIntensityScore}/100 · 供能 磷${analysis.energySystemPercent.phosphagen}%/无氧糖${analysis.energySystemPercent.anaerobicGlycolysis}%/有氧糖${analysis.energySystemPercent.aerobicGlycolysis}%/有氧${analysis.energySystemPercent.aerobicOxidation}% · 建议恢复 ${analysis.recoveryLower}–${analysis.recoveryUpper} 小时`,
            `${sprintIntervalEntries(record).map((entry) => `G${entry.group} ${formatNumber(entry.distance, 0)}m/${formatNumber(entry.time, 3)}s/强${entry.intensityPercent ? formatNumber(entry.intensityPercent, 1) : "—"}%/小歇${formatNumber(entry.rest, 0)}s${entry.bigGroupRest ? `/大歇${formatNumber(entry.bigGroupRest, 0)}s` : ""}`).join(" → ")}${record.notes ? `；${record.notes}` : ""}`
          );
        }
        return dailyListItem(
          `${record.distance} 米 · ${formatNumber(record.time, 3)} 秒`,
          `${sprintFocusLabel(record)} · ${record.session || "训练"} · 强度 ${intensityText(calculateSprintIntensity(record))} · RPE ${record.rpe || "—"}`,
          record.notes || ""
        );
      }),
      ...strengthDay.map((record) => {
        const isAscending = isAscendingStrength(record);
        return dailyListItem(
          isAscending
            ? `${record.exercise} · ${record.sets} 组递增至 ${formatNumber(record.load, 1)} kg`
            : `${record.exercise} · ${record.sets} × ${record.reps} @ ${formatNumber(record.load, 1)} kg`,
          `力量 · 容量 ${formatInteger(strengthRecordVolume(record))} kg · ${isAscending ? `平均递增强度 ${intensityText(calculateStrengthIntensity(record))}` : `强度 ${intensityText(calculateStrengthIntensity(record))}`} · RPE ${record.rpe || "—"}`,
          isAscending
            ? `${strengthSequenceText(record)}${record.notes ? `；${record.notes}` : ""}`
            : record.notes || ""
        );
      })
    ];
    dailyTrainingList.innerHTML = trainingItems.length
      ? trainingItems.join("")
      : '<p class="daily-list-empty">当天没有实际训练记录</p>';

    dailyHealthList.innerHTML = readinessData.length
      ? readinessData.map(({ record, readiness }) => dailyListItem(
        `${record.athlete} · 状态 ${readiness.score} 分`,
        `${readiness.label} · 晨脉 ${record.morningHr} bpm · 静息 ${record.restingHr ?? "—"} bpm · 睡眠 ${formatNumber(readiness.sleepQuality.metrics.totalSleep, 1)} 小时 · 质量 ${readiness.sleepQuality.score}/100`,
        `${readiness.sleepQuality.stageRecorded
          ? `深睡 ${formatNumber(record.deepSleep, 1)}h / 浅睡 ${formatNumber(record.lightSleep, 1)}h / REM ${formatNumber(record.remSleep, 1)}h / 清醒 ${formatNumber(record.awakeSleep || 0, 1)}h · `
          : ""}呼吸率 ${readiness.sleepQuality.metrics.respiratoryRateMin ?? "—"}–${readiness.sleepQuality.metrics.respiratoryRateMax ?? "—"} 次/分 · 睡眠心率 ${record.sleepHeartRateMin ?? "—"}–${record.sleepHeartRateMax ?? "—"} bpm · 疲劳 ${record.fatigue}/5 · 酸痛 ${record.soreness}/5 · 压力 ${record.stress}/5 · 情绪 ${record.mood}/5`
      )).join("")
      : '<p class="daily-list-empty">当天未记录身体状态</p>';

    const advice = dailyAdvice(
      {
        ...load,
        score: combinedLoad.score ?? load.score
      },
      plannedLoad,
      readinessAverage === null ? null : { score: readinessAverage },
      sprintDay,
      strengthDay,
      planDay,
      healthDay
    );
    dailyAdviceTitle.textContent = advice.title;
    dailyAdviceText.textContent = advice.text;
  }

  function renderSummary() {
    ensureSummaryStateDefaults();
    renderSummaryAthleteOptions();
    renderSummaryMetrics();
    renderSummaryCalendar();
    renderDailySummary();
    renderNavCounts();
  }

  function renderAll() {
    refreshAthleteDatalist();
    renderMetrics();
    renderNavCounts();
    renderSprint();
    renderStrength();
    renderHealth();
    renderPlan();
    renderSummary();
    renderBaseline();
    renderArchiveTransfer();
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    if (
      !sprintRecords.length &&
      !strengthRecords.length &&
      !healthRecords.length &&
      !planRecords.length &&
      !sprintBenchmarks.length &&
      !strengthMaxRecords.length
    ) {
      showToast("暂无可导出的记录", true);
      return;
    }
    const headers = [
      "记录类型", "日期", "运动员", "距离(m)", "成绩(s)", "均速(m/s)", "风速(m/s)", "反应时间(s)",
      "短跑课次", "计时方式", "RPE", "动作", "重量(kg)", "组数", "次数", "力量组明细", "训练容量(kg)",
      "估算1RM(kg)", "力量课次", "晨脉(bpm)", "日常静息心率(bpm)", "睡眠(h)", "睡眠质量(1-5)", "疲劳(1-5)",
      "酸痛(1-5)", "压力(1-5)", "情绪(1-5)", "状态分", "体重(kg)", "备注",
      "训练强度(%)", "强度方式", "强度基准", "个人最大1RM(kg)", "短跑分类", "速度耐力组次", "大组数", "平均大组间歇(秒)", "整体间歇强度", "磷酸原系统(%)", "无氧糖酵解(%)", "有氧糖酵解(%)", "有氧氧化(%)", "最大速度刺激(%)", "速度耐力刺激(%)", "乳酸耐受刺激(%)", "专项耐力刺激(%)", "刺激系统", "建议恢复(小时)", "入睡时间", "醒来时间", "深睡(h)", "浅睡(h)", "REM(h)", "清醒(h)", "睡眠呼吸率下限", "睡眠呼吸率上限", "睡眠呼吸率均值", "睡眠心率下限", "睡眠心率上限", "综合睡眠质量", "计划类型", "计划主题", "训练目的", "计划内容", "目标强度", "强度依据", "计划状态"
    ];
    const makeRow = (values) => headers.map((header) => values[header] ?? "");
    const rows = [];
    sprintRecords.forEach((record) => {
      const intensity = calculateSprintIntensity(record);
      const intervalAnalysis = isIntervalSprint(record) ? sprintIntervalAnalysis(record) : null;
      rows.push(makeRow({
        "记录类型": "短跑",
        "日期": record.date,
        "运动员": record.athlete,
        "距离(m)": record.distance,
        "成绩(s)": formatNumber(record.time, 3),
        "均速(m/s)": formatNumber(Number(record.distance) / Number(record.time), 2),
        "风速(m/s)": record.wind ?? "",
        "反应时间(s)": record.reaction ?? "",
        "短跑课次": record.session || "",
        "计时方式": record.timing || "",
        "RPE": record.rpe || "",
        "备注": record.notes || "",
        "训练强度(%)": Number.isFinite(Number(intensity.percent)) ? formatNumber(intensity.percent, 1) : "",
        "强度方式": intensity.source,
        "强度基准": intensity.detail || "",
        "短跑分类": sprintFocusLabel(record),
        "速度耐力组次": isIntervalSprint(record)
          ? sprintIntervalEntries(record).map((entry) =>
            `G${entry.group} ${formatNumber(entry.distance, 0)}m/${formatNumber(entry.time, 3)}s/强度${formatNumber(entry.intensityPercent, 1)}%/小歇${formatNumber(entry.rest, 0)}s${entry.bigGroupRest ? `/大歇${formatNumber(entry.bigGroupRest, 0)}s` : ""}`
          ).join(" → ")
          : "",
        "大组数": intervalAnalysis?.groupCount ?? "",
        "平均大组间歇(秒)": intervalAnalysis?.averageBigRest === null
          ? ""
          : intervalAnalysis?.averageBigRest ?? "",
        "整体间歇强度": intervalAnalysis?.overallIntensityScore ?? "",
        "磷酸原系统(%)": intervalAnalysis?.energySystemPercent.phosphagen ?? "",
        "无氧糖酵解(%)": intervalAnalysis?.energySystemPercent.anaerobicGlycolysis ?? "",
        "有氧糖酵解(%)": intervalAnalysis?.energySystemPercent.aerobicGlycolysis ?? "",
        "有氧氧化(%)": intervalAnalysis?.energySystemPercent.aerobicOxidation ?? "",
        "最大速度刺激(%)": intervalAnalysis?.stimulusPercent.maxSpeed ?? "",
        "速度耐力刺激(%)": intervalAnalysis?.stimulusPercent.speedEndurance ?? "",
        "乳酸耐受刺激(%)": intervalAnalysis?.stimulusPercent.lactateTolerance ?? "",
        "专项耐力刺激(%)": intervalAnalysis?.stimulusPercent.specialEndurance ?? "",
        "刺激系统": intervalAnalysis?.system || "",
        "建议恢复(小时)": intervalAnalysis
          ? `${intervalAnalysis.recoveryLower}-${intervalAnalysis.recoveryUpper}`
          : ""
      }));
    });
    strengthRecords.forEach((record) => {
      const intensity = calculateStrengthIntensity(record);
      rows.push(makeRow({
        "记录类型": "力量",
        "日期": record.date,
        "运动员": record.athlete,
        "RPE": record.rpe || "",
        "动作": record.exercise,
        "重量(kg)": record.load,
        "组数": record.sets,
        "次数": record.reps,
        "力量组明细": isAscendingStrength(record) ? strengthSequenceText(record) : "",
        "训练容量(kg)": formatNumber(strengthRecordVolume(record), 0),
        "估算1RM(kg)": formatNumber(strengthRecordOneRepMax(record), 1),
        "力量课次": record.session || "",
        "备注": record.notes || "",
        "训练强度(%)": Number.isFinite(Number(intensity.percent)) ? formatNumber(intensity.percent, 1) : "",
        "强度方式": intensity.source,
        "个人最大1RM(kg)": intensity.baseline ? formatNumber(intensity.baseline, 1) : ""
      }));
    });
    healthRecords.forEach((record) => {
      rows.push(makeRow({
        "记录类型": "身体状态",
        "日期": record.date,
        "运动员": record.athlete,
        "晨脉(bpm)": record.morningHr,
        "日常静息心率(bpm)": record.restingHr ?? "",
        "睡眠(h)": record.sleepHours,
        "睡眠质量(1-5)": record.sleepQuality,
        "疲劳(1-5)": record.fatigue,
        "酸痛(1-5)": record.soreness,
        "压力(1-5)": record.stress,
        "情绪(1-5)": record.mood,
        "状态分": computeReadiness(record).score,
        "体重(kg)": record.bodyWeight ?? "",
        "入睡时间": record.sleepOnset || "",
        "醒来时间": record.sleepWake || "",
        "深睡(h)": record.deepSleep ?? "",
        "浅睡(h)": record.lightSleep ?? "",
        "REM(h)": record.remSleep ?? "",
        "清醒(h)": record.awakeSleep ?? "",
        "睡眠呼吸率下限": record.sleepRespiratoryRateMin ?? record.sleepRespiratoryRate ?? "",
        "睡眠呼吸率上限": record.sleepRespiratoryRateMax ?? record.sleepRespiratoryRate ?? "",
        "睡眠呼吸率均值": computeSleepMetrics(record).respiratoryRate ?? "",
        "睡眠心率下限": record.sleepHeartRateMin ?? "",
        "睡眠心率上限": record.sleepHeartRateMax ?? "",
        "综合睡眠质量": computeSleepQuality(record).score,
        "备注": record.notes || ""
      }));
    });
    planRecords.forEach((record) => {
      rows.push(makeRow({
        "记录类型": "训练计划",
        "日期": record.date,
        "运动员": record.athlete,
        "强度方式": record.intensityBasis,
        "备注": record.notes || "",
        "计划类型": record.type || "",
        "计划主题": record.title,
        "训练目的": record.purpose || "",
        "计划内容": record.content || "",
        "目标强度": record.intensity,
        "强度依据": record.intensityBasis,
        "计划状态": record.status || ""
      }));
    });
    sprintBenchmarks.forEach((record) => {
      rows.push(makeRow({
        "记录类型": "最好成绩基准",
        "日期": record.date,
        "运动员": record.athlete,
        "距离(m)": record.distance,
        "成绩(s)": formatNumber(record.time, 3),
        "强度方式": record.sourceType || "",
        "短跑分类": record.distance >= 100 ? "速度耐力" : "速度训练",
        "备注": record.notes || ""
      }));
    });
    strengthMaxRecords.forEach((record) => {
      const oneRm = calculateOneRepMax(record.load, record.reps);
      rows.push(makeRow({
        "记录类型": "力量最大基准",
        "日期": record.date,
        "运动员": record.athlete,
        "动作": record.exercise,
        "重量(kg)": record.load,
        "次数": record.reps,
        "估算1RM(kg)": formatNumber(oneRm, 1),
        "个人最大1RM(kg)": formatNumber(oneRm, 1),
        "备注": record.notes || ""
      }));
    });
    rows.sort((a, b) => String(b[1]).localeCompare(String(a[1])));
    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    downloadFile(`\uFEFF${csv}`, `训练数据_${localDateString(new Date())}.csv`, "text/csv;charset=utf-8");
    showToast("全部训练数据已导出");
  }

  function exportBackup() {
    const exportedAt = new Date();
    const backup = {
      format: "sprint-lab-archive",
      app: "疾速档案",
      version: 15,
      exportedAt: exportedAt.toISOString(),
      counts: {
        sprint: sprintRecords.length,
        strength: strengthRecords.length,
        health: healthRecords.length,
        plans: planRecords.length,
        sprintBenchmarks: sprintBenchmarks.length,
        strengthMaxRecords: strengthMaxRecords.length
      },
      sprint: sprintRecords,
      strength: strengthRecords,
      health: healthRecords,
      plans: planRecords,
      sprintBenchmarks,
      strengthMaxRecords
    };
    const time = `${String(exportedAt.getHours()).padStart(2, "0")}${String(exportedAt.getMinutes()).padStart(2, "0")}`;
    downloadFile(
      JSON.stringify(backup, null, 2),
      `疾速档案_完整备份_${localDateString(exportedAt)}_${time}.json`,
      "application/json"
    );
    localStorage.setItem(LAST_ARCHIVE_BACKUP_KEY, exportedAt.toISOString());
    renderArchiveTransfer();
    showToast("完整档案已下载，可导入到其他设备");
  }

  function normalizeImported(records, validator) {
    if (!Array.isArray(records)) {
      return [];
    }
    return records
      .map((record) => ({
        ...record,
        id: typeof record.id === "string" && record.id ? record.id : makeId()
      }))
      .filter(validator);
  }

  function mergeRecords(existing, incoming) {
    const ids = new Set(existing.map((record) => record.id));
    return [...existing, ...incoming.filter((record) => !ids.has(record.id))];
  }

  function handleImport(event) {
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const archiveData = parsed &&
          typeof parsed.data === "object" &&
          parsed.data !== null
            ? parsed.data
            : parsed;
        const incomingSprint = normalizeImported(
          archiveData.sprint ||
            archiveData.records ||
            (Array.isArray(archiveData) ? archiveData : []),
          isValidSprint
        );
        const incomingStrength = normalizeImported(archiveData.strength, isValidStrength);
        const incomingHealth = normalizeImported(archiveData.health, isValidHealth);
        const incomingPlans = normalizeImported(
          archiveData.plans || archiveData.plan,
          isValidPlan
        );
        const incomingSprintBenchmarks = normalizeImported(
          archiveData.sprintBenchmarks,
          isValidSprintBenchmark
        );
        const incomingStrengthMax = normalizeImported(
          archiveData.strengthMaxRecords,
          isValidStrengthMax
        );
        const total = incomingSprint.length +
          incomingStrength.length +
          incomingHealth.length +
          incomingPlans.length +
          incomingSprintBenchmarks.length +
          incomingStrengthMax.length;
        if (!total) {
          throw new Error("No valid records");
        }
        const importMode = document.querySelector(
          'input[name="archiveImportMode"]:checked'
        )?.value || "replace";
        const previousTotal = sprintRecords.length +
          strengthRecords.length +
          healthRecords.length +
          planRecords.length +
          sprintBenchmarks.length +
          strengthMaxRecords.length;
        if (importMode === "replace") {
          const confirmed = window.confirm(
            `完整恢复会用档案中的 ${total} 条数据替换当前设备上的 ${previousTotal} 条数据。是否继续？`
          );
          if (!confirmed) {
            return;
          }
          sprintRecords = incomingSprint;
          strengthRecords = incomingStrength;
          healthRecords = incomingHealth;
          planRecords = incomingPlans;
          sprintBenchmarks = incomingSprintBenchmarks;
          strengthMaxRecords = incomingStrengthMax;
        } else {
          sprintRecords = mergeRecords(sprintRecords, incomingSprint);
          strengthRecords = mergeRecords(strengthRecords, incomingStrength);
          healthRecords = mergeRecords(healthRecords, incomingHealth);
          planRecords = mergeRecords(planRecords, incomingPlans);
          sprintBenchmarks = mergeRecords(sprintBenchmarks, incomingSprintBenchmarks);
          strengthMaxRecords = mergeRecords(strengthMaxRecords, incomingStrengthMax);
        }
        saveCollection(STORAGE_KEYS.sprint, sprintRecords);
        saveCollection(STORAGE_KEYS.strength, strengthRecords);
        saveCollection(STORAGE_KEYS.health, healthRecords);
        saveCollection(STORAGE_KEYS.plan, planRecords);
        saveCollection(STORAGE_KEYS.sprintBenchmark, sprintBenchmarks);
        saveCollection(STORAGE_KEYS.strengthMax, strengthMaxRecords);
        renderAll();
        const importedTotal = sprintRecords.length +
          strengthRecords.length +
          healthRecords.length +
          planRecords.length +
          sprintBenchmarks.length +
          strengthMaxRecords.length -
          previousTotal;
        showToast(importMode === "replace"
          ? `完整档案已恢复，共 ${total} 条数据`
          : `合并完成，新增 ${importedTotal} 条记录`);
      } catch (error) {
        showToast("导入失败，请选择疾速档案导出的完整 JSON 文件", true);
      } finally {
        importFile.value = "";
      }
    };
    reader.onerror = () => {
      showToast("文件读取失败", true);
      importFile.value = "";
    };
    reader.readAsText(file);
  }

  function appendDemo(records, demoData, storageKey, label) {
    if (records.length && !window.confirm(`将在现有记录后追加${label}示例，是否继续？`)) {
      return;
    }
    return [...records, ...demoData.map((record) => ({ ...record, id: makeId() }))];
  }

  function loadSprintDemo() {
    const next = appendDemo(sprintRecords, sprintDemo, STORAGE_KEYS.sprint, "短跑");
    if (!next) {
      return;
    }
    sprintRecords = next;
    saveCollection(STORAGE_KEYS.sprint, sprintRecords);
    renderAll();
    showToast("短跑示例已载入");
  }

  function loadStrengthDemo() {
    const next = appendDemo(strengthRecords, strengthDemo, STORAGE_KEYS.strength, "力量");
    if (!next) {
      return;
    }
    strengthRecords = next;
    saveCollection(STORAGE_KEYS.strength, strengthRecords);
    renderAll();
    showToast("力量示例已载入");
  }

  function loadHealthDemo() {
    const next = appendDemo(healthRecords, healthDemo, STORAGE_KEYS.health, "身体状态");
    if (!next) {
      return;
    }
    healthRecords = next;
    saveCollection(STORAGE_KEYS.health, healthRecords);
    renderAll();
    showToast("身体状态示例已载入");
  }

  function loadPlanDemo() {
    const next = appendDemo(planRecords, planDemo, STORAGE_KEYS.plan, "训练计划");
    if (!next) {
      return;
    }
    planRecords = next;
    saveCollection(STORAGE_KEYS.plan, planRecords);
    renderAll();
    showToast("训练计划示例已载入");
  }

  function handleRecordAction(event) {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }
    const { action, id, type } = button.dataset;
    if (type === "sprint" && action === "edit") {
      editSprintRecord(id);
    } else if (type === "sprint" && action === "delete") {
      deleteSprintRecord(id);
    } else if (type === "strength" && action === "edit") {
      editStrengthRecord(id);
    } else if (type === "strength" && action === "delete") {
      deleteStrengthRecord(id);
    } else if (type === "health" && action === "edit") {
      editHealthRecord(id);
    } else if (type === "health" && action === "delete") {
      deleteHealthRecord(id);
    } else if (type === "plan" && action === "edit") {
      editPlanRecord(id);
    } else if (type === "plan" && action === "delete") {
      deletePlanRecord(id);
    } else if (type === "sprintBaseline" && action === "edit") {
      editSprintBaseline(id);
    } else if (type === "sprintBaseline" && action === "delete") {
      deleteSprintBaseline(id);
    } else if (type === "strengthBaseline" && action === "edit") {
      editStrengthBaseline(id);
    } else if (type === "strengthBaseline" && action === "delete") {
      deleteStrengthBaseline(id);
    }
  }

  sprintForm.addEventListener("submit", handleSprintSubmit);
  cancelSprintEditBtn.addEventListener("click", resetSprintForm);
  timeInput.addEventListener("input", updateSprintCalculation);
  distanceInput.addEventListener("change", updateSprintCalculation);
  sprintFocus.addEventListener("change", updateSprintCalculation);
  sprintRecordMode.addEventListener("change", updateSprintCalculation);
  $("addSprintIntervalBtn").addEventListener("click", () => {
    const entries = readSprintIntervalEntries();
    const last = entries.at(-1);
    addSprintIntervalRow({
      distance: last?.distance || distanceInput.value,
      time: last?.time || "",
      rest: 60,
      group: last?.group || 1,
      bigGroupRest: 0
    });
    updateSprintCalculation();
  });
  rpeInput.addEventListener("input", updateSprintRange);
  sprintIntensityMode.addEventListener("change", () => {
    updateSprintIntensityVisibility();
    updateSprintCalculation();
  });
  sprintManualIntensity.addEventListener("input", () => {
    setFieldError(sprintManualIntensity, "");
    updateSprintCalculation();
  });
  athleteInput.addEventListener("change", () => {
    updateSprintCalculation();
    if ([...chartAthlete.options].some((option) => option.value === athleteInput.value.trim())) {
      chartAthlete.value = athleteInput.value.trim();
      renderSprintChart();
      renderSprintRaceModel();
    }
  });
  [athleteInput, dateInput, timeInput, windInput, reactionInput].forEach((input) => {
    input.addEventListener("input", () => {
      setFieldError(input, "");
      if (input === athleteInput || input === timeInput) {
        updateSprintCalculation();
      }
    });
  });
  searchInput.addEventListener("input", renderSprintRecords);
  distanceFilter.addEventListener("change", renderSprintRecords);
  sprintFocusFilter.addEventListener("change", renderSprintRecords);
  sortSelect.addEventListener("change", renderSprintRecords);
  chartAthlete.addEventListener("change", () => {
    renderSprintChart();
    renderSprintRaceModel();
  });
  sprintChartFocus.addEventListener("change", renderSprintChart);
  sprintRaceAnchor.addEventListener("change", renderSprintRaceModel);
  sprintRaceProfiles.addEventListener("click", (event) => {
    const button = event.target.closest("[data-race-anchor]");
    if (!button) {
      return;
    }
    sprintRaceAnchor.value = button.dataset.raceAnchor;
    renderSprintRaceModel();
  });
  recordsBody.addEventListener("click", handleRecordAction);
  mobileRecords.addEventListener("click", handleRecordAction);

  strengthForm.addEventListener("submit", handleStrengthSubmit);
  cancelStrengthEditBtn.addEventListener("click", resetStrengthForm);
  strengthExercise.addEventListener("change", () => {
    updateCustomExerciseVisibility();
    setFieldError(strengthExercise, "");
  });
  strengthSetMode.addEventListener("change", () => {
    updateStrengthSetModeVisibility();
    updateStrengthCalculation();
  });
  $("addAscendingSetBtn").addEventListener("click", () => {
    const rows = readAscendingStrengthEntries();
    const last = rows.at(-1);
    addAscendingStrengthRow({
      load: last?.load ? Number((last.load + 5).toFixed(1)) : "",
      reps: last?.reps ? Math.max(1, last.reps - 1) : ""
    });
    updateStrengthCalculation();
  });
  strengthRpe.addEventListener("input", updateStrengthRange);
  strengthIntensityMode.addEventListener("change", () => {
    updateStrengthIntensityVisibility();
    updateStrengthCalculation();
  });
  strengthManualIntensity.addEventListener("input", () => {
    setFieldError(strengthManualIntensity, "");
    updateStrengthCalculation();
  });
  [strengthLoad, strengthSets, strengthReps].forEach((input) => {
    input.addEventListener("input", updateStrengthCalculation);
  });
  [strengthAthlete, strengthDate, strengthLoad, strengthSets, strengthReps, customExercise].forEach((input) => {
    input.addEventListener("input", () => setFieldError(input, ""));
  });
  strengthSearch.addEventListener("input", renderStrengthRecords);
  strengthExerciseFilter.addEventListener("change", renderStrengthRecords);
  strengthSort.addEventListener("change", renderStrengthRecords);
  strengthChartAthlete.addEventListener("change", () => {
    renderStrengthOptions();
    renderStrengthIntensityTargets();
    renderStrengthChart();
  });
  strengthChartExercise.addEventListener("change", () => {
    renderStrengthIntensityTargets();
    renderStrengthChart();
  });
  strengthBody.addEventListener("click", handleRecordAction);
  strengthMobile.addEventListener("click", handleRecordAction);

  healthForm.addEventListener("submit", handleHealthSubmit);
  cancelHealthEditBtn.addEventListener("click", resetHealthForm);
  [
    healthAthlete,
    healthDate,
    morningHr,
    restingHr,
    sleepHours,
    sleepOnset,
    sleepWake,
    deepSleep,
    lightSleep,
    remSleep,
    awakeSleep,
    sleepRespiratoryRateMin,
    sleepRespiratoryRateMax,
    sleepHeartRateMin,
    sleepHeartRateMax,
    sleepQuality,
    fatigue,
    soreness,
    stress,
    mood
  ].forEach((input) => {
    input.addEventListener("input", () => {
      if (input.closest(".field")) {
        setFieldError(input, "");
      }
      updateWellnessLabels();
      updateHealthPreview();
    });
  });
  bodyWeight.addEventListener("input", () => {
    setFieldError(bodyWeight, "");
    updateHealthPreview();
  });
  healthSearch.addEventListener("input", renderHealthRecords);
  healthAthleteFilter.addEventListener("change", renderHealthRecords);
  healthSort.addEventListener("change", renderHealthRecords);
  healthChartAthlete.addEventListener("change", () => {
    renderHealthDashboard();
    renderHealthChart();
  });
  healthBody.addEventListener("click", handleRecordAction);
  healthMobile.addEventListener("click", handleRecordAction);

  planForm.addEventListener("submit", handlePlanSubmit);
  cancelPlanEditBtn.addEventListener("click", resetPlanForm);
  planIntensityBasis.addEventListener("change", updatePlanIntensity);
  planIntensity.addEventListener("input", () => {
    setFieldError(planIntensity, "");
    updatePlanIntensity();
  });
  [planAthlete, planDate, planTitle].forEach((input) => {
    input.addEventListener("input", () => setFieldError(input, ""));
  });
  planSearch.addEventListener("input", renderPlanRecords);
  planTypeFilter.addEventListener("change", renderPlanRecords);
  planStatusFilter.addEventListener("change", renderPlanRecords);
  planSort.addEventListener("change", renderPlanRecords);
  planBody.addEventListener("click", handleRecordAction);
  planMobile.addEventListener("click", handleRecordAction);

  sprintBaselineForm.addEventListener("submit", handleSprintBaselineSubmit);
  cancelSprintBaselineEdit.addEventListener("click", resetSprintBaselineForm);
  [sprintBaselineAthlete, sprintBaselineDate, sprintBaselineTime].forEach((input) => {
    input.addEventListener("input", () => setFieldError(input, ""));
  });
  sprintBaselineList.addEventListener("click", handleRecordAction);

  strengthBaselineForm.addEventListener("submit", handleStrengthBaselineSubmit);
  cancelStrengthBaselineEdit.addEventListener("click", resetStrengthBaselineForm);
  strengthBaselineExercise.addEventListener("change", () => {
    updateStrengthBaselineCustomVisibility();
    setFieldError(strengthBaselineExercise, "");
  });
  [strengthBaselineLoad, strengthBaselineReps].forEach((input) => {
    input.addEventListener("input", () => {
      setFieldError(input, "");
      updateStrengthBaselineCalculation();
    });
  });
  [strengthBaselineAthlete, strengthBaselineDate, strengthBaselineCustomExercise].forEach((input) => {
    input.addEventListener("input", () => setFieldError(input, ""));
  });
  strengthBaselineList.addEventListener("click", handleRecordAction);

  summaryAthleteFilter.addEventListener("change", renderSummary);
  summaryMonth.addEventListener("change", () => {
    const monthValue = summaryMonth.value || monthString(new Date());
    summaryMonth.value = monthValue;
    if (!summaryDate.value.startsWith(monthValue)) {
      summaryDate.value = `${monthValue}-01`;
    }
    renderSummary();
  });
  $("summaryPrevMonth").addEventListener("click", () => {
    const monthValue = shiftMonth(summaryMonth.value || monthString(new Date()), -1);
    summaryMonth.value = monthValue;
    summaryDate.value = `${monthValue}-01`;
    renderSummary();
  });
  $("summaryNextMonth").addEventListener("click", () => {
    const monthValue = shiftMonth(summaryMonth.value || monthString(new Date()), 1);
    summaryMonth.value = monthValue;
    summaryDate.value = `${monthValue}-01`;
    renderSummary();
  });
  summaryDate.addEventListener("change", () => {
    ensureSummaryStateDefaults();
    summaryMonth.value = summaryDate.value.slice(0, 7);
    renderSummary();
  });
  summaryCalendar.addEventListener("click", (event) => {
    const day = event.target.closest("[data-date]");
    if (!day) {
      return;
    }
    summaryDate.value = day.dataset.date;
    summaryMonth.value = day.dataset.date.slice(0, 7);
    renderSummary();
  });

  document.querySelectorAll("[data-module-target]").forEach((button) => {
    button.addEventListener("click", () => setActiveModule(button.dataset.moduleTarget));
  });
  $("exportCsvBtn").addEventListener("click", exportCsv);
  $("backupBtn").addEventListener("click", exportBackup);
  $("importBtn").addEventListener("click", () => importFile.click());
  $("downloadArchiveButton").addEventListener("click", exportBackup);
  $("importArchiveButton").addEventListener("click", () => importFile.click());
  $("downloadCsvSecondaryButton").addEventListener("click", exportCsv);
  importFile.addEventListener("change", handleImport);
  $("loadDemoBtn").addEventListener("click", loadSprintDemo);
  $("loadStrengthDemoBtn").addEventListener("click", loadStrengthDemo);
  $("loadHealthDemoBtn").addEventListener("click", loadHealthDemo);
  $("loadPlanDemoBtn").addEventListener("click", loadPlanDemo);
  $("clearFiltersBtn").addEventListener("click", () => {
    searchInput.value = "";
    distanceFilter.value = "all";
    sprintFocusFilter.value = "all";
    sortSelect.value = "date-desc";
    sprintChartFocus.value = "all";
    renderSprintRecords();
    renderSprintChart();
  });
  $("clearStrengthFiltersBtn").addEventListener("click", () => {
    strengthSearch.value = "";
    strengthExerciseFilter.value = "all";
    strengthSort.value = "date-desc";
    renderStrengthRecords();
  });
  $("clearHealthFiltersBtn").addEventListener("click", () => {
    healthSearch.value = "";
    healthAthleteFilter.value = "all";
    healthSort.value = "date-desc";
    renderHealthRecords();
  });
  $("clearPlanFiltersBtn").addEventListener("click", () => {
    planSearch.value = "";
    planTypeFilter.value = "all";
    planStatusFilter.value = "all";
    planSort.value = "date-asc";
    renderPlanRecords();
  });

  setDefaultDates();
  ensureSummaryStateDefaults();
  setupAthletePickers();
  resetSprintBaselineForm();
  resetStrengthBaselineForm();
  renderSprintIntervalRows();
  updateSprintIntensityVisibility();
  updateSprintRange();
  updateSprintCalculation();
  updateStrengthIntensityVisibility();
  renderAscendingStrengthRows();
  updateStrengthSetModeVisibility();
  updateStrengthRange();
  updateStrengthCalculation();
  updateWellnessLabels();
  updateHealthPreview();
  updatePlanIntensity();
  setActiveModule(activeModule);
  renderAll();
  initializeCloudSync();
})();
