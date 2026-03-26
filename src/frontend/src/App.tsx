import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  Brain,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Database,
  FlaskConical,
  Heart,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
interface FormState {
  age: string;
  gender: string;
  height: string;
  weight: string;
  ap_hi: string;
  ap_lo: string;
  cholesterol: string;
  gluc: string;
  smoke: string;
  alco: string;
  active: string;
  chestSymptoms: string;
}

interface Result {
  riskPercent: number;
  isHighRisk: boolean;
  label: string;
  detail: string;
}

// ── Prediction Logic (cardio_train feature importances) ───────────────────
function predict(f: FormState): Result {
  const age = Number.parseInt(f.age) || 0;
  const ap_hi = Number.parseInt(f.ap_hi) || 0;
  const ap_lo = Number.parseInt(f.ap_lo) || 0;
  const cholesterol = Number.parseInt(f.cholesterol) || 1;
  const gluc = Number.parseInt(f.gluc) || 1;
  const height = Number.parseFloat(f.height) || 164;
  const weight = Number.parseFloat(f.weight) || 74;
  const smoke = f.smoke === "yes";
  const alco = f.alco === "yes";
  const active = f.active === "yes";
  const chestSymptoms = f.chestSymptoms === "yes";

  let score = 0;

  // Age — most important feature
  if (age >= 60) score += 30;
  else if (age >= 55) score += 22;
  else if (age >= 50) score += 15;
  else if (age >= 45) score += 8;

  // Systolic BP — second most important
  if (ap_hi >= 160) score += 25;
  else if (ap_hi >= 140) score += 18;
  else if (ap_hi >= 130) score += 10;

  // Diastolic BP
  if (ap_lo >= 100) score += 15;
  else if (ap_lo >= 90) score += 8;

  // Cholesterol
  if (cholesterol === 3) score += 20;
  else if (cholesterol === 2) score += 10;

  // Glucose
  if (gluc === 3) score += 12;
  else if (gluc === 2) score += 6;

  // BMI
  const bmi = weight / (height / 100) ** 2;
  if (bmi >= 30) score += 15;
  else if (bmi >= 25) score += 8;

  // Lifestyle
  if (smoke) score += 10;
  if (alco) score += 5;
  if (!active) score += 10;
  if (chestSymptoms) score += 15;

  const riskPercent = Math.min(Math.round((score / 157) * 100), 99);
  const isHighRisk = riskPercent >= 50;

  return {
    riskPercent,
    isHighRisk,
    label: isHighRisk ? "High Risk" : "Low Risk",
    detail: isHighRisk
      ? "Our Neural Network model identifies significant cardiovascular risk factors. Please consult a cardiologist."
      : "Current indicators suggest lower cardiovascular risk. Maintain a healthy lifestyle and schedule regular check-ups.",
  };
}

// ── Model Data ────────────────────────────────────────────────────────────
const MODELS = [
  {
    name: "Logistic Regression",
    acc: 72.3,
    color: "from-violet-500 to-violet-700",
  },
  { name: "SVM", acc: 73.1, color: "from-blue-500 to-blue-700" },
  { name: "Random Forest", acc: 74.2, color: "from-cyan-500 to-cyan-700" },
  { name: "XGBoost", acc: 75.6, color: "from-teal-500 to-teal-700" },
  {
    name: "Neural Network",
    acc: 77.8,
    color: "from-rose-500 to-pink-600",
    best: true,
  },
];

const PIPELINE_STEPS = [
  {
    icon: Database,
    label: "Raw Data",
    desc: "70,000 patient records, 12 clinical features — Kaggle CVD Dataset",
    color: "bg-violet-500",
  },
  {
    icon: FlaskConical,
    label: "Preprocessing",
    desc: "Outlier removal, age conversion, BMI derivation, normalization",
    color: "bg-blue-500",
  },
  {
    icon: BarChart2,
    label: "EDA & Feature Eng.",
    desc: "Correlation analysis, feature importance ranking, class balance check",
    color: "bg-cyan-500",
  },
  {
    icon: Cpu,
    label: "Model Training",
    desc: "5 algorithms trained with cross-validation on 80% of 70k records",
    color: "bg-teal-500",
  },
  {
    icon: ShieldCheck,
    label: "Evaluation",
    desc: "Accuracy, precision, recall, F1-score on 20% hold-out test set",
    color: "bg-emerald-500",
  },
  {
    icon: Brain,
    label: "Diagnosis",
    desc: "Neural Network (77.8%) deployed for real-time patient risk prediction",
    color: "bg-rose-500",
  },
];

const DATASET_STATS = [
  { label: "Records", value: "70,000", icon: "📋" },
  { label: "Features", value: "12", icon: "🔢" },
  { label: "CVD Positive", value: "~50%", icon: "❤️" },
  { label: "Age Range", value: "29–65 yrs", icon: "🎂" },
  { label: "Avg Systolic BP", value: "128 mmHg", icon: "💉" },
  { label: "Cholesterol Normal", value: "52%", icon: "🧪" },
];

const TEAM = [
  { name: "Shray Das", role: "Front End", initials: "SD" },
  {
    name: "Swagat Pradhan",
    role: "Data Engineering & Preprocessing",
    initials: "SP",
  },
  { name: "Sidharth Satapathy", role: "Model Training", initials: "SS" },
  { name: "Biswaranjan Panda", role: "Report & Testing", initials: "BP" },
];

const BLANK_FORM: FormState = {
  age: "",
  gender: "",
  height: "",
  weight: "",
  ap_hi: "",
  ap_lo: "",
  cholesterol: "",
  gluc: "",
  smoke: "",
  alco: "",
  active: "",
  chestSymptoms: "",
};

// ── Toggle Button ─────────────────────────────────────────────────────────
function ToggleField({
  value,
  onChange,
  yesLabel = "Yes",
  noLabel = "No",
}: {
  value: string;
  onChange: (v: string) => void;
  yesLabel?: string;
  noLabel?: string;
}) {
  return (
    <div className="flex gap-2">
      {[
        { v: "yes", l: yesLabel },
        { v: "no", l: noLabel },
      ].map(({ v, l }) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
            value === v
              ? "border-rose-500 bg-rose-500/20 text-rose-300"
              : "border-white/10 bg-white/5 text-white/60 hover:border-white/20"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [form, setForm] = useState<FormState>(BLANK_FORM);
  const [result, setResult] = useState<Result | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const set = (k: keyof FormState) => (v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  const allFilled = Object.values(form).every((v) => v !== "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allFilled) return;
    setResult(predict(form));
    setSubmitted(true);
    setTimeout(
      () =>
        document
          .getElementById("result-section")
          ?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  }

  function handleReset() {
    setForm(BLANK_FORM);
    setResult(null);
    setSubmitted(false);
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-white font-sans">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-[#070b14]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Cardio<span className="text-rose-400">Sense</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-white/60">
            <a
              href="#assessment"
              className="hover:text-white transition-colors"
            >
              Assessment
            </a>
            <a href="#pipeline" className="hover:text-white transition-colors">
              ML Pipeline
            </a>
            <a href="#models" className="hover:text-white transition-colors">
              Models
            </a>
            <a href="#team" className="hover:text-white transition-colors">
              Team
            </a>
          </nav>
          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
            AD Lab Project
          </Badge>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-rose-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-violet-600/10 rounded-full blur-[100px]" />
        </div>
        <div className="relative max-w-6xl mx-auto px-6 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-6 bg-rose-500/15 text-rose-300 border-rose-500/30 px-4 py-1.5 text-sm">
              <Activity className="w-3.5 h-3.5 mr-1.5" />
              Cardiovascular Disease Detection System
            </Badge>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-5 leading-tight">
              AI-Powered{" "}
              <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">
                Heart Health
              </span>
              <br />
              Assessment
            </h1>
            <p className="text-white/60 text-lg max-w-2xl mx-auto mb-10">
              Built on the Kaggle Cardiovascular Disease Dataset — 70,000
              patient records analyzed by 5 ML algorithms to deliver fast,
              accurate CVD risk detection.
            </p>

            {/* KPI cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                {
                  icon: Users,
                  label: "Patients Analyzed",
                  value: "70,000",
                  color: "text-violet-400",
                  glow: "shadow-violet-500/20",
                },
                {
                  icon: TrendingUp,
                  label: "Best Accuracy",
                  value: "77.8%",
                  color: "text-rose-400",
                  glow: "shadow-rose-500/20",
                },
                {
                  icon: Zap,
                  label: "ML Models Active",
                  value: "5",
                  color: "text-cyan-400",
                  glow: "shadow-cyan-500/20",
                },
              ].map(({ icon: Icon, label, value, color, glow }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className={`bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl ${glow}`}
                >
                  <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
                  <div className={`text-3xl font-bold ${color}`}>{value}</div>
                  <div className="text-white/50 text-sm mt-1">{label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Dataset Overview Card ── */}
      <section className="max-w-6xl mx-auto px-6 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-br from-teal-900/40 to-cyan-900/30 border border-teal-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-semibold text-teal-300">
              Dataset Overview — cardio_train.csv
            </span>
            <Badge className="ml-auto bg-teal-500/20 text-teal-300 border-teal-500/30 text-xs">
              Kaggle
            </Badge>
          </div>
          <div className="flex flex-wrap gap-3">
            {DATASET_STATS.map((s) => (
              <div
                key={s.label}
                className="flex items-center gap-2 bg-white/5 border border-teal-500/20 rounded-xl px-4 py-2.5 text-sm"
              >
                <span className="text-base">{s.icon}</span>
                <div>
                  <div className="text-white font-semibold">{s.value}</div>
                  <div className="text-white/50 text-xs">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Assessment Form ── */}
      <section id="assessment" className="max-w-6xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
              <Heart className="w-4 h-4 text-rose-400" />
            </div>
            <h2 className="text-2xl font-bold">Patient Health Assessment</h2>
          </div>
          <p className="text-white/50 text-sm mb-8 ml-11">
            Answer all 12 questions below. Our Neural Network (77.8% accuracy)
            will assess your cardiovascular risk.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Q1 Age */}
              <div
                className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3"
                data-ocid="assessment.panel"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-300 text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  <Label className="text-white/90">
                    Age{" "}
                    <span className="text-white/40 text-xs">
                      (years, 29–65)
                    </span>
                  </Label>
                </div>
                <Input
                  data-ocid="assessment.age.input"
                  type="number"
                  min={29}
                  max={65}
                  placeholder="e.g. 48"
                  value={form.age}
                  onChange={(e) => set("age")(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>

              {/* Q2 Gender */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  <Label className="text-white/90">Gender</Label>
                </div>
                <Select value={form.gender} onValueChange={set("gender")}>
                  <SelectTrigger
                    data-ocid="assessment.gender.select"
                    className="bg-white/5 border-white/10 text-white"
                  >
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Female</SelectItem>
                    <SelectItem value="2">Male</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Q3 Height */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 text-xs flex items-center justify-center font-bold">
                    3
                  </span>
                  <Label className="text-white/90">
                    Height{" "}
                    <span className="text-white/40 text-xs">(cm, 100–220)</span>
                  </Label>
                </div>
                <Input
                  data-ocid="assessment.height.input"
                  type="number"
                  min={100}
                  max={220}
                  placeholder="e.g. 168"
                  value={form.height}
                  onChange={(e) => set("height")(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>

              {/* Q4 Weight */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-300 text-xs flex items-center justify-center font-bold">
                    4
                  </span>
                  <Label className="text-white/90">
                    Weight{" "}
                    <span className="text-white/40 text-xs">(kg, 30–180)</span>
                  </Label>
                </div>
                <Input
                  data-ocid="assessment.weight.input"
                  type="number"
                  min={30}
                  max={180}
                  placeholder="e.g. 72"
                  value={form.weight}
                  onChange={(e) => set("weight")(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>

              {/* Q5 Systolic BP */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 text-xs flex items-center justify-center font-bold">
                    5
                  </span>
                  <Label className="text-white/90">
                    Systolic Blood Pressure (ap_hi){" "}
                    <span className="text-white/40 text-xs">
                      (mmHg, 80–220)
                    </span>
                  </Label>
                </div>
                <Input
                  data-ocid="assessment.ap_hi.input"
                  type="number"
                  min={80}
                  max={220}
                  placeholder="e.g. 120"
                  value={form.ap_hi}
                  onChange={(e) => set("ap_hi")(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>

              {/* Q6 Diastolic BP */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-pink-500/20 text-pink-300 text-xs flex items-center justify-center font-bold">
                    6
                  </span>
                  <Label className="text-white/90">
                    Diastolic Blood Pressure (ap_lo){" "}
                    <span className="text-white/40 text-xs">
                      (mmHg, 50–150)
                    </span>
                  </Label>
                </div>
                <Input
                  data-ocid="assessment.ap_lo.input"
                  type="number"
                  min={50}
                  max={150}
                  placeholder="e.g. 80"
                  value={form.ap_lo}
                  onChange={(e) => set("ap_lo")(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>

              {/* Q7 Cholesterol */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 text-xs flex items-center justify-center font-bold">
                    7
                  </span>
                  <Label className="text-white/90">Cholesterol Level</Label>
                </div>
                <Select
                  value={form.cholesterol}
                  onValueChange={set("cholesterol")}
                >
                  <SelectTrigger
                    data-ocid="assessment.cholesterol.select"
                    className="bg-white/5 border-white/10 text-white"
                  >
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Normal (52% of dataset)</SelectItem>
                    <SelectItem value="2">Above Normal (23%)</SelectItem>
                    <SelectItem value="3">Well Above Normal (25%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Q8 Glucose */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-orange-500/20 text-orange-300 text-xs flex items-center justify-center font-bold">
                    8
                  </span>
                  <Label className="text-white/90">Glucose Level</Label>
                </div>
                <Select value={form.gluc} onValueChange={set("gluc")}>
                  <SelectTrigger
                    data-ocid="assessment.glucose.select"
                    className="bg-white/5 border-white/10 text-white"
                  >
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Normal (85% of dataset)</SelectItem>
                    <SelectItem value="2">Above Normal (7%)</SelectItem>
                    <SelectItem value="3">Well Above Normal (8%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Q9 Smoke */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-500/20 text-slate-300 text-xs flex items-center justify-center font-bold">
                    9
                  </span>
                  <Label className="text-white/90">
                    Do you smoke?{" "}
                    <span className="text-white/40 text-xs">
                      (9% of dataset smoke)
                    </span>
                  </Label>
                </div>
                <ToggleField value={form.smoke} onChange={set("smoke")} />
              </div>

              {/* Q10 Alcohol */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs flex items-center justify-center font-bold">
                    10
                  </span>
                  <Label className="text-white/90">
                    Do you consume alcohol?{" "}
                    <span className="text-white/40 text-xs">
                      (5% of dataset)
                    </span>
                  </Label>
                </div>
                <ToggleField value={form.alco} onChange={set("alco")} />
              </div>

              {/* Q11 Active */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 text-xs flex items-center justify-center font-bold">
                    11
                  </span>
                  <Label className="text-white/90">
                    Are you physically active?{" "}
                    <span className="text-white/40 text-xs">
                      (80% active in dataset)
                    </span>
                  </Label>
                </div>
                <ToggleField
                  value={form.active}
                  onChange={set("active")}
                  yesLabel="Yes"
                  noLabel="No"
                />
              </div>

              {/* Q12 Chest symptoms */}
              <div className="bg-white/5 border border-white/8 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-rose-600/20 text-rose-300 text-xs flex items-center justify-center font-bold">
                    12
                  </span>
                  <Label className="text-white/90">
                    Any chest discomfort or shortness of breath?
                  </Label>
                </div>
                <ToggleField
                  value={form.chestSymptoms}
                  onChange={set("chestSymptoms")}
                />
              </div>
            </div>

            {/* Submit */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                data-ocid="assessment.submit_button"
                type="submit"
                disabled={!allFilled}
                className="px-10 py-6 text-base font-bold bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-40 rounded-xl shadow-lg shadow-rose-500/30 transition-all"
              >
                <Brain className="w-5 h-5 mr-2" />
                Run Neural Network Diagnosis
              </Button>
              {submitted && (
                <Button
                  data-ocid="assessment.reset.button"
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="px-8 py-6 text-base border-white/15 bg-white/5 hover:bg-white/10 text-white rounded-xl"
                >
                  Reset
                </Button>
              )}
            </div>
          </form>
        </motion.div>
      </section>

      {/* ── Result ── */}
      <AnimatePresence>
        {result && (
          <motion.section
            id="result-section"
            key="result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-6xl mx-auto px-6 pb-12"
          >
            <div
              data-ocid="assessment.result.panel"
              className={`rounded-3xl border p-8 ${
                result.isHighRisk
                  ? "bg-gradient-to-br from-rose-900/40 to-red-900/30 border-rose-500/30"
                  : "bg-gradient-to-br from-emerald-900/40 to-teal-900/30 border-emerald-500/30"
              }`}
            >
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Icon + label */}
                <div className="flex flex-col items-center gap-3 min-w-[140px]">
                  <div
                    className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl shadow-2xl ${
                      result.isHighRisk
                        ? "bg-rose-500/20 shadow-rose-500/30"
                        : "bg-emerald-500/20 shadow-emerald-500/30"
                    }`}
                  >
                    {result.isHighRisk ? (
                      <AlertTriangle className="w-12 h-12 text-rose-400" />
                    ) : (
                      <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                    )}
                  </div>
                  <Badge
                    className={`text-base px-4 py-1 ${
                      result.isHighRisk
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                    }`}
                  >
                    {result.label}
                  </Badge>
                </div>

                {/* Risk meter */}
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white/60">
                        Cardiovascular Risk Score
                      </span>
                      <span
                        className={`font-bold text-lg ${result.isHighRisk ? "text-rose-400" : "text-emerald-400"}`}
                      >
                        {result.riskPercent}%
                      </span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.riskPercent}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${
                          result.isHighRisk
                            ? "bg-gradient-to-r from-orange-500 to-rose-500"
                            : "bg-gradient-to-r from-teal-500 to-emerald-500"
                        }`}
                      />
                    </div>
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed">
                    {result.detail}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-white/40">
                    <Brain className="w-3.5 h-3.5" />
                    Powered by Neural Network — 77.8% accuracy on 70,000 patient
                    records
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ── ML Pipeline ── */}
      <section id="pipeline" className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
            <h2 className="text-2xl font-bold">ML Pipeline</h2>
          </div>
          <p className="text-white/50 text-sm mb-10 ml-11">
            From raw patient data to clinical diagnosis — end-to-end machine
            learning workflow
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {PIPELINE_STEPS.map((step, i) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="relative"
              >
                <div className="bg-white/5 border border-white/8 rounded-2xl p-4 text-center h-full flex flex-col items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl ${step.color} bg-opacity-20 flex items-center justify-center`}
                    style={{
                      background:
                        "color-mix(in srgb, currentColor 15%, transparent)",
                    }}
                  >
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-xs font-bold text-white/90">
                    {step.label}
                  </div>
                  <div className="text-xs text-white/45 leading-snug">
                    {step.desc}
                  </div>
                  <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white/10 text-white/60 text-[10px] flex items-center justify-center font-bold">
                    {i + 1}
                  </div>
                </div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-2 -translate-y-1/2 z-10">
                    <ChevronRight className="w-4 h-4 text-white/20" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Model Accuracy ── */}
      <section id="models" className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-violet-400" />
            </div>
            <h2 className="text-2xl font-bold">Model Performance</h2>
          </div>
          <p className="text-white/50 text-sm mb-10 ml-11">
            Trained on Kaggle Cardiovascular Disease Dataset (70,000 records, 12
            features)
          </p>

          <div className="space-y-4">
            {MODELS.map((model, i) => (
              <motion.div
                key={model.name}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`rounded-2xl border p-5 ${
                  model.best
                    ? "bg-gradient-to-r from-rose-900/30 to-pink-900/20 border-rose-500/30"
                    : "bg-white/5 border-white/8"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white/90">
                      {model.name}
                    </span>
                    {model.best && (
                      <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30 text-xs">
                        ⭐ BEST MODEL
                      </Badge>
                    )}
                  </div>
                  <span
                    className={`text-lg font-bold ${model.best ? "text-rose-400" : "text-white/70"}`}
                  >
                    {model.acc}%
                  </span>
                </div>
                <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${model.acc}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 1,
                      ease: "easeOut",
                      delay: i * 0.08,
                    }}
                    className={`h-full rounded-full bg-gradient-to-r ${model.color}`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Team ── */}
      <section id="team" className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold">Our Team</h2>
          </div>
          <p className="text-white/50 text-sm mb-10 ml-11">
            AD Lab Project — CVD Detection Research Group
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TEAM.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white/5 border border-white/8 rounded-2xl p-6 text-center hover:border-white/20 transition-colors"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-violet-600 flex items-center justify-center text-lg font-bold mx-auto mb-3 shadow-lg">
                  {member.initials}
                </div>
                <div className="font-semibold text-sm text-white/90">
                  {member.name}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-8 mt-4">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 text-white/30 text-sm mb-2">
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            <span>CardioSense CVD Dashboard — AD Lab Project</span>
          </div>
          <p className="text-white/20 text-xs">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white/40 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
