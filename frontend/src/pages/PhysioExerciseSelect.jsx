import { useNavigate } from "react-router-dom";

export default function PhysioExerciseSelect() {
  const navigate = useNavigate();

  const exercises = [
    {
      id: "raise-leg",
      title: "Raise Leg Exercise",
      description: "Strengthen your leg muscles with controlled raises",
      icon: "🦵",
      gradient: "from-purple-500 to-indigo-600",
      route: "/physiotherapy"
    },
    {
      id: "leg-marching",
      title: "Leg Marching",
      description: "Improve mobility with marching exercises",
      icon: "🚶",
      gradient: "from-blue-500 to-cyan-600",
      route: "/leg-marching"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8E7FF] via-[#C9D4FF] to-[#B5C5FF] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl">
        {/* Back Button */}
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-2 text-[#17153B] hover:text-[#4B3BCB] transition-colors"
        >
          <span>←</span>
          <span className="font-medium">Back to Home</span>
        </button>

        {/* Header */}
        <div className="rounded-[32px] shadow-2xl bg-white/90 backdrop-blur-md border border-[#E6E2FF] px-6 py-8 md:px-10 md:py-10 mb-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4B3BCB] to-[#6B5DD3] px-4 py-1.5 text-xs font-medium text-white shadow-lg">
            Physiotherapy Exercises
          </p>
          <h1 className="mt-4 text-xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#17153B] to-[#4B3BCB] bg-clip-text text-transparent">
            Select Your Exercise
          </h1>
          <p className="mt-3 text-slate-600">
            Choose a physiotherapy exercise to track your progress and improve your mobility
          </p>
        </div>

        {/* Exercise Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {exercises.map((exercise) => (
            <div
              key={exercise.id}
              className="group rounded-[24px] bg-white/90 backdrop-blur-md border border-[#E6E2FF] p-8 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
              onClick={() => navigate(exercise.route)}
            >
              {/* Icon */}
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${exercise.gradient} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                {exercise.icon}
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-[#17153B] mb-2">
                {exercise.title}
              </h3>
              <p className="text-slate-600 mb-6">
                {exercise.description}
              </p>

              {/* Button */}
              <button className="flex items-center gap-2 text-[#4B3BCB] font-semibold group-hover:gap-3 transition-all">
                Get Started
                <span>→</span>
              </button>
            </div>
          ))}
        </div>

        {/* Info Card */}
        <div className="mt-8 rounded-[24px] bg-gradient-to-br from-[#17153B] to-[#4B3BCB] p-6 text-white shadow-xl">
          <div className="flex items-start gap-4">
            <span className="text-3xl">💡</span>
            <div>
              <h3 className="font-semibold text-lg mb-2">How it works</h3>
              <p className="text-white/80 text-sm">
                Each exercise uses AI-powered pose detection to track your movements in real-time. 
                Complete your sets and view detailed progress reports to monitor your improvement over time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}