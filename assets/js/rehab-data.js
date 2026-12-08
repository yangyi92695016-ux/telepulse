/* ============================================================
   TelePulse · 远脉 — 康复动作库 + 病症康复方案（三语）
   · 动作要点 / 禁忌 / 节奏、病症方案「前期 / 中期 / 后期」结构
     改编自开源项目 MoonWave（MIT License © 2026 changmengyue, Soul965）
     https://github.com/changmengyue/MoonWave
   · 计数参数（静止角 / 目标角 / 方向）参考 PostureVision（MIT）
   角度说明：signal 为 AI 实时测得的关节角度；increase = 动作中角度变大，decrease = 变小
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";

  /* ---------- 动作库 ---------- */
  const EX = [
    {
      id: "shoulder_flex", part: "upper", view: "side", posture: "stand", signal: "armElev", side: "auto",
      dir: "increase", rest: 20, restRange: [0, 45], target: 90, targetRange: [60, 170], holdMs: 1000, ray: true,
      rules: ["trunkLean", "shrug", "elbowStraight"], difficulty: 1,
      name: { zh: "肩关节前屈", en: "Shoulder Flexion", ko: "어깨 앞으로 들기" },
      muscles: { zh: "三角肌前束、冈上肌", en: "Anterior deltoid, supraspinatus", ko: "전면 삼각근, 극상근" },
      steps: {
        zh: ["站立或坐位，手臂自然下垂，掌心朝向身体", "手肘伸直，手臂向正前方缓慢上举到无痛的最大角度", "在最高点停留 1 秒，再缓慢放下"],
        en: ["Stand or sit with your arm relaxed at your side, palm facing in", "Keep the elbow straight and slowly raise the arm forward to the highest pain-free angle", "Hold for 1 second at the top, then lower slowly"],
        ko: ["서거나 앉은 자세에서 팔을 자연스럽게 내리고 손바닥은 몸쪽을 향합니다", "팔꿈치를 편 채로 통증이 없는 범위까지 팔을 앞으로 천천히 들어 올립니다", "가장 높은 지점에서 1초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["术后早期的前屈幅度请遵医嘱", "疼痛明显时减小幅度，避免耸肩代偿"],
        en: ["After surgery, follow your surgeon's range limits", "Reduce the range if pain increases; don't shrug to compensate"],
        ko: ["수술 후 초기에는 의사가 정한 각도를 지키세요", "통증이 심해지면 범위를 줄이고, 어깨를 으쓱하며 보상하지 마세요"]
      },
      rhythm: { zh: "上举 2 秒 · 停留 1 秒 · 放下 2 秒，上举时呼气", en: "Raise 2 s · hold 1 s · lower 2 s; breathe out as you raise", ko: "올리기 2초 · 유지 1초 · 내리기 2초, 올릴 때 숨을 내쉽니다" },
      camera: { zh: "侧身对着摄像头，头部到髋部完整入镜", en: "Side-on to the camera, head to hips in frame", ko: "카메라에 옆모습이 보이게 서고, 머리부터 엉덩이까지 화면에 담기게 하세요" }
    },
    {
      id: "shoulder_abd", part: "upper", view: "front", posture: "stand", signal: "armElev", side: "auto",
      dir: "increase", rest: 20, restRange: [0, 45], target: 90, targetRange: [60, 150], holdMs: 1000, ray: true,
      rules: ["trunkSide", "shrug", "elbowStraight", "abdTooHigh"], difficulty: 1,
      name: { zh: "肩关节外展", en: "Shoulder Abduction", ko: "어깨 옆으로 들기" },
      muscles: { zh: "三角肌中束、冈上肌", en: "Middle deltoid, supraspinatus", ko: "중간 삼각근, 극상근" },
      steps: {
        zh: ["面向摄像头站立，手臂垂于体侧", "手臂伸直，从身体侧面向外缓慢抬起，掌心朝下", "抬至约肩高（90°）停留 1 秒，再缓慢放下"],
        en: ["Face the camera with your arms by your sides", "Keep the arm straight and lift it out to the side, palm down", "Raise to about shoulder height (90°), hold 1 second, then lower slowly"],
        ko: ["카메라를 정면으로 보고 서서 팔을 몸 옆에 둡니다", "팔을 편 채로 손바닥을 아래로 하여 옆으로 천천히 들어 올립니다", "어깨 높이(약 90°)에서 1초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["有肩峰撞击或疼痛加重时减小幅度，一般不超过 120°", "肩袖术后请遵医嘱"],
        en: ["With impingement or increasing pain, reduce the range, usually staying below 120°", "After rotator-cuff surgery, follow medical advice"],
        ko: ["충돌증후군이 있거나 통증이 심해지면 범위를 줄이고 보통 120°를 넘기지 마세요", "회전근개 수술 후에는 의료진의 지시를 따르세요"]
      },
      rhythm: { zh: "抬起 2 秒 · 停留 1 秒 · 放下 2 秒", en: "Lift 2 s · hold 1 s · lower 2 s", ko: "들기 2초 · 유지 1초 · 내리기 2초" },
      camera: { zh: "正面对着摄像头，上半身完整入镜", en: "Face the camera, upper body in frame", ko: "카메라 정면, 상체 전체가 화면에 담기게" }
    },
    {
      id: "arm_raise", part: "upper", view: "front", posture: "stand", signal: "armElevBoth", side: "both",
      dir: "increase", rest: 20, restRange: [0, 45], target: 150, targetRange: [100, 175], holdMs: 1000, ray: false,
      rules: ["trunkLean", "shrug", "armsUneven"], difficulty: 2,
      name: { zh: "双臂上举", en: "Overhead Arm Raise", ko: "양팔 머리 위로 들기" },
      muscles: { zh: "三角肌、前锯肌、斜方肌下部", en: "Deltoids, serratus anterior, lower trapezius", ko: "삼각근, 전거근, 하부 승모근" },
      steps: {
        zh: ["面向摄像头站立，双臂垂于体侧", "双臂伸直从体前缓慢上举，尽量举过头顶", "停留 1 秒后沿原路缓慢放下"],
        en: ["Face the camera with your arms by your sides", "Keep both arms straight and slowly raise them in front of you, as far overhead as you can", "Hold 1 second, then lower slowly along the same path"],
        ko: ["카메라 정면으로 서서 양팔을 몸 옆에 둡니다", "양팔을 편 채로 앞쪽으로 천천히 들어 가능한 한 머리 위까지 올립니다", "1초 유지한 뒤 같은 경로로 천천히 내립니다"]
      },
      caution: {
        zh: ["不要后仰腰部来代偿举高", "肩部活动明显受限者先从单侧前屈开始"],
        en: ["Don't arch your lower back to get higher", "If shoulder motion is very limited, start with single-arm flexion"],
        ko: ["더 높이 들기 위해 허리를 젖히지 마세요", "어깨 가동 범위가 많이 제한되면 한쪽 팔 굴곡부터 시작하세요"]
      },
      rhythm: { zh: "上举 2 秒 · 停留 1 秒 · 放下 2 秒", en: "Raise 2 s · hold 1 s · lower 2 s", ko: "올리기 2초 · 유지 1초 · 내리기 2초" },
      camera: { zh: "正面对着摄像头，双手举起时也要在画面内", en: "Face the camera; keep your hands in frame when raised", ko: "카메라 정면, 팔을 올렸을 때 손까지 화면에 보이게" }
    },
    {
      id: "elbow_flex", part: "upper", view: "front", posture: "stand", signal: "elbow", side: "auto",
      dir: "decrease", rest: 165, restRange: [135, 181], target: 60, targetRange: [40, 110], holdMs: 0, ray: false,
      rules: ["upperArmDrift", "trunkLean"], difficulty: 1,
      name: { zh: "肘关节屈伸", en: "Elbow Flexion & Extension", ko: "팔꿈치 굽혔다 펴기" },
      muscles: { zh: "肱二头肌、肱肌、肱三头肌", en: "Biceps, brachialis, triceps", ko: "이두근, 상완근, 삼두근" },
      steps: {
        zh: ["站立或坐位，大臂贴紧身体两侧", "前臂向上屈肘到最大角度（可手持水瓶等轻物）", "再缓慢伸直，直到手臂完全伸展"],
        en: ["Stand or sit with your upper arms against your sides", "Bend the elbow to bring the forearm up as far as possible (a light water bottle is fine)", "Slowly straighten the arm all the way"],
        ko: ["서거나 앉아서 위팔을 몸통 옆에 붙입니다", "팔꿈치를 굽혀 아래팔을 최대한 들어 올립니다 (물병 같은 가벼운 물건 가능)", "팔이 완전히 펴질 때까지 천천히 폅니다"]
      },
      caution: {
        zh: ["肘部术后早期请遵医嘱控制角度与负重", "大臂保持不动，不要甩动身体借力"],
        en: ["After elbow surgery, follow medical advice on range and load", "Keep the upper arm still; don't swing your body"],
        ko: ["팔꿈치 수술 후 초기에는 각도와 무게를 의료진 지시에 따르세요", "위팔은 고정하고 몸을 흔들어 반동을 주지 마세요"]
      },
      rhythm: { zh: "屈肘 2 秒 · 伸直 2 秒，屈肘时呼气", en: "Bend 2 s · straighten 2 s; breathe out as you bend", ko: "굽히기 2초 · 펴기 2초, 굽힐 때 숨을 내쉽니다" },
      camera: { zh: "正面或侧面均可，上半身完整入镜", en: "Front or side view, upper body in frame", ko: "정면 또는 옆면, 상체 전체가 화면에 담기게" }
    },
    {
      id: "neck_tilt", part: "neck", view: "front", posture: "stand", signal: "neckTilt", side: "both",
      dir: "increase", rest: 4, restRange: [0, 10], target: 25, targetRange: [10, 40], holdMs: 2000, ray: false,
      rules: ["shoulderLevel"], difficulty: 1,
      name: { zh: "颈部侧屈", en: "Neck Side Bend", ko: "목 옆으로 기울이기" },
      muscles: { zh: "斜方肌上部、肩胛提肌、胸锁乳突肌", en: "Upper trapezius, levator scapulae, SCM", ko: "상부 승모근, 견갑거근, 흉쇄유돌근" },
      steps: {
        zh: ["坐直或站直，面向摄像头，双肩放松下沉", "头部缓慢向一侧倾斜，耳朵靠向肩膀", "停留 2 秒后回正，再换另一侧（每侧计 1 次）"],
        en: ["Sit or stand tall facing the camera, shoulders relaxed and down", "Slowly tilt your head to one side, ear towards shoulder", "Hold 2 seconds, return to centre, then switch sides (each side counts as 1)"],
        ko: ["카메라를 보고 바르게 앉거나 서서 어깨에 힘을 뺍니다", "머리를 한쪽으로 천천히 기울여 귀를 어깨 쪽으로 가져갑니다", "2초 유지 후 제자리로 돌아와 반대쪽도 합니다 (한쪽당 1회)"]
      },
      caution: {
        zh: ["出现头晕、手臂麻木或放射痛请立即停止并就医", "肩膀保持不动，不要耸肩去够耳朵"],
        en: ["Stop and seek medical advice if you feel dizzy or get arm numbness or radiating pain", "Keep your shoulders still; don't shrug up towards your ear"],
        ko: ["어지럼증, 팔 저림, 방사통이 있으면 즉시 멈추고 진료를 받으세요", "어깨는 움직이지 말고, 귀에 닿으려고 어깨를 올리지 마세요"]
      },
      rhythm: { zh: "侧屈 2 秒 · 停留 2 秒 · 回正 2 秒，自然呼吸", en: "Tilt 2 s · hold 2 s · return 2 s; breathe normally", ko: "기울이기 2초 · 유지 2초 · 돌아오기 2초, 자연스럽게 호흡" },
      camera: { zh: "正面对着摄像头，头部和双肩清晰入镜", en: "Face the camera with head and shoulders clearly visible", ko: "카메라 정면, 머리와 양어깨가 잘 보이게" }
    },
    {
      id: "knee_ext_seated", part: "knee", view: "side", posture: "sit", signal: "knee", side: "auto",
      dir: "increase", rest: 95, restRange: [70, 120], target: 160, targetRange: [130, 175], holdMs: 2000, ray: true,
      rules: ["thighLift", "trunkLean"], difficulty: 1,
      name: { zh: "坐位伸膝", en: "Seated Knee Extension", ko: "앉아서 무릎 펴기" },
      muscles: { zh: "股四头肌", en: "Quadriceps", ko: "대퇴사두근" },
      steps: {
        zh: ["坐在椅子上，大腿贴住椅面，小腿自然下垂", "缓慢伸直膝盖，直到小腿与大腿接近一条直线", "伸到最大后停留 2 秒，再缓慢放下"],
        en: ["Sit on a chair with your thigh supported and lower leg hanging down", "Slowly straighten the knee until the lower leg is nearly in line with the thigh", "Hold 2 seconds at full extension, then lower slowly"],
        ko: ["의자에 앉아 허벅지를 의자 면에 붙이고 종아리는 자연스럽게 내립니다", "종아리가 허벅지와 거의 일직선이 될 때까지 무릎을 천천히 폅니다", "끝까지 편 상태에서 2초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["膝关节伸直受限或有积液时，幅度宜小", "术后早期遵医嘱，可先不负重"],
        en: ["Use a smaller range if extension is limited or the knee is swollen", "Early after surgery, follow medical advice and start without weights"],
        ko: ["무릎 펴짐이 제한되거나 부종이 있으면 범위를 작게 하세요", "수술 후 초기에는 의료진 지시에 따라 무게 없이 시작하세요"]
      },
      rhythm: { zh: "伸膝 2 秒 · 停留 2 秒 · 放下 2 秒，伸膝时呼气", en: "Straighten 2 s · hold 2 s · lower 2 s; breathe out as you straighten", ko: "펴기 2초 · 유지 2초 · 내리기 2초, 펼 때 숨을 내쉽니다" },
      camera: { zh: "侧对摄像头坐好，髋、膝、踝完整入镜", en: "Sit side-on to the camera with hip, knee and ankle in frame", ko: "카메라에 옆모습으로 앉아 엉덩이·무릎·발목이 보이게" }
    },
    {
      id: "knee_flex_stand", part: "knee", view: "side", posture: "stand", signal: "knee", side: "auto",
      dir: "decrease", rest: 172, restRange: [150, 181], target: 95, targetRange: [70, 130], holdMs: 1000, ray: true,
      rules: ["thighForward", "trunkLean"], difficulty: 1,
      name: { zh: "站立屈膝", en: "Standing Knee Flexion", ko: "서서 무릎 굽히기" },
      muscles: { zh: "腘绳肌、腓肠肌", en: "Hamstrings, gastrocnemius", ko: "햄스트링, 비복근" },
      steps: {
        zh: ["侧对摄像头站立，可扶椅背保持平衡", "一侧膝盖向后弯曲，脚跟向臀部方向抬起", "大腿保持垂直，停留 1 秒后缓慢放下"],
        en: ["Stand side-on to the camera, holding a chair back for balance", "Bend one knee, bringing the heel up towards your buttock", "Keep the thigh vertical, hold 1 second, then lower slowly"],
        ko: ["카메라에 옆모습으로 서서 균형을 위해 의자 등받이를 잡습니다", "한쪽 무릎을 뒤로 굽혀 발뒤꿈치를 엉덩이 쪽으로 올립니다", "허벅지는 수직을 유지하고 1초 유지 후 천천히 내립니다"]
      },
      caution: {
        zh: ["平衡较差者务必扶稳", "膝关节急性肿痛期暂停训练"],
        en: ["Hold on firmly if your balance is poor", "Pause this exercise during acute knee swelling or pain"],
        ko: ["균형이 좋지 않으면 반드시 단단히 잡고 하세요", "무릎이 급성으로 붓거나 아플 때는 쉬세요"]
      },
      rhythm: { zh: "屈膝 2 秒 · 停留 1 秒 · 放下 2 秒", en: "Bend 2 s · hold 1 s · lower 2 s", ko: "굽히기 2초 · 유지 1초 · 내리기 2초" },
      camera: { zh: "侧对摄像头，全身入镜", en: "Side-on to the camera, whole body in frame", ko: "카메라에 옆모습, 전신이 화면에 담기게" }
    },
    {
      id: "wall_squat", part: "knee", view: "side", posture: "stand", signal: "knee", side: "auto",
      dir: "decrease", rest: 172, restRange: [150, 181], target: 100, targetRange: [80, 140], holdMs: 5000, ray: true,
      rules: ["kneeTooDeep"], difficulty: 3,
      name: { zh: "靠墙静蹲", en: "Wall Squat", ko: "벽 스쿼트" },
      muscles: { zh: "股四头肌、臀大肌", en: "Quadriceps, gluteus maximus", ko: "대퇴사두근, 대둔근" },
      steps: {
        zh: ["背靠墙站立，双脚离墙约 30 cm、与肩同宽", "背部贴墙缓慢下蹲，至膝关节约 90°（以无痛为限）", "保持 5 秒后缓慢站起"],
        en: ["Stand with your back against a wall, feet about 30 cm out and shoulder-width apart", "Slide down the wall until the knees are bent to about 90° (stay pain-free)", "Hold 5 seconds, then slowly stand up"],
        ko: ["벽에 등을 대고 서서 발은 벽에서 약 30cm 떨어뜨리고 어깨너비로 벌립니다", "등을 벽에 붙인 채 무릎이 약 90°가 될 때까지 천천히 내려갑니다 (통증 없는 범위)", "5초 유지한 뒤 천천히 일어섭니다"]
      },
      caution: {
        zh: ["膝关节急性疼痛或肿胀期禁用", "骨质疏松者避免屈膝超过 90°"],
        en: ["Do not do this during acute knee pain or swelling", "With osteoporosis, avoid bending the knees beyond 90°"],
        ko: ["무릎에 급성 통증이나 부종이 있을 때는 금지입니다", "골다공증이 있으면 무릎을 90° 이상 굽히지 마세요"]
      },
      rhythm: { zh: "下蹲 3 秒 · 保持 5 秒 · 站起 3 秒，下蹲时呼气", en: "Lower 3 s · hold 5 s · rise 3 s; breathe out going down", ko: "내려가기 3초 · 유지 5초 · 올라오기 3초, 내려갈 때 숨을 내쉽니다" },
      camera: { zh: "侧对摄像头，全身入镜", en: "Side-on to the camera, whole body in frame", ko: "카메라에 옆모습, 전신이 화면에 담기게" }
    },
    {
      id: "slr", part: "hip", view: "side", posture: "supine", signal: "hipFlex", side: "auto",
      dir: "increase", rest: 3, restRange: [0, 20], target: 40, targetRange: [20, 60], holdMs: 2000, ray: true,
      rules: ["kneeStraight"], difficulty: 2,
      name: { zh: "直腿抬高", en: "Straight Leg Raise", ko: "누워서 다리 곧게 들기" },
      muscles: { zh: "股四头肌、髂腰肌", en: "Quadriceps, iliopsoas", ko: "대퇴사두근, 장요근" },
      steps: {
        zh: ["仰卧在垫子上并侧对摄像头，另一侧膝盖可屈起", "训练腿伸直、脚尖勾起，缓慢抬高约 30–45°", "停留 2 秒后缓慢放下"],
        en: ["Lie on your back on a mat, side-on to the camera; bend the other knee if you like", "Keep the working leg straight with toes pulled up, and slowly lift it to about 30–45°", "Hold 2 seconds, then lower slowly"],
        ko: ["매트에 누워 카메라에 옆모습이 보이게 하고, 반대쪽 무릎은 세워도 됩니다", "운동하는 다리는 곧게 펴고 발끝을 당긴 채 약 30–45°까지 천천히 들어 올립니다", "2초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["腰部疼痛加重时减小幅度", "全程膝盖保持伸直"],
        en: ["Reduce the range if low-back pain increases", "Keep the knee straight throughout"],
        ko: ["허리 통증이 심해지면 범위를 줄이세요", "동작 내내 무릎을 곧게 유지하세요"]
      },
      rhythm: { zh: "抬腿 2 秒 · 停留 2 秒 · 放下 2 秒，抬腿时呼气", en: "Lift 2 s · hold 2 s · lower 2 s; breathe out as you lift", ko: "들기 2초 · 유지 2초 · 내리기 2초, 들 때 숨을 내쉽니다" },
      camera: { zh: "躺下后侧对摄像头，全身入镜（摄像头放低）", en: "Lie side-on to the camera with your whole body in frame (place the camera low)", ko: "누운 상태로 옆모습, 전신이 화면에 담기게 (카메라를 낮게)" }
    },
    {
      id: "glute_bridge", part: "hip", view: "side", posture: "supine", signal: "bridge", side: "auto",
      dir: "increase", rest: 135, restRange: [110, 152], target: 165, targetRange: [150, 180], holdMs: 3000, ray: false,
      rules: ["hipHyperext"], difficulty: 2,
      name: { zh: "臀桥", en: "Glute Bridge", ko: "브리지 (엉덩이 들기)" },
      muscles: { zh: "臀大肌、竖脊肌、腘绳肌", en: "Gluteus maximus, erector spinae, hamstrings", ko: "대둔근, 척추기립근, 햄스트링" },
      steps: {
        zh: ["仰卧屈膝，双脚踩地与髋同宽，侧对摄像头", "臀部发力抬起，至肩、髋、膝成一条直线", "停留 3 秒后缓慢放下"],
        en: ["Lie on your back with knees bent, feet flat hip-width apart, side-on to the camera", "Squeeze your glutes and lift your hips until shoulders, hips and knees form a straight line", "Hold 3 seconds, then lower slowly"],
        ko: ["무릎을 세우고 누워 발을 골반 너비로 바닥에 두고, 카메라에 옆모습이 보이게 합니다", "엉덩이에 힘을 주어 어깨·골반·무릎이 일직선이 될 때까지 들어 올립니다", "3초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["腰椎急性疼痛或椎间盘突出急性期避免过伸", "术后遵医嘱"],
        en: ["Avoid over-arching during acute low-back pain or an acute disc problem", "After surgery, follow medical advice"],
        ko: ["급성 요통이나 디스크 급성기에는 허리를 과도하게 젖히지 마세요", "수술 후에는 의료진 지시를 따르세요"]
      },
      rhythm: { zh: "抬起 2 秒 · 停留 3 秒 · 放下 2 秒，抬臀时呼气", en: "Lift 2 s · hold 3 s · lower 2 s; breathe out as you lift", ko: "올리기 2초 · 유지 3초 · 내리기 2초, 올릴 때 숨을 내쉽니다" },
      camera: { zh: "躺下后侧对摄像头，肩到脚完整入镜", en: "Lie side-on to the camera with shoulders to feet in frame", ko: "누운 상태로 옆모습, 어깨부터 발까지 화면에 담기게" }
    },
    {
      id: "hip_abd", part: "hip", view: "front", posture: "stand", signal: "legAbd", side: "auto",
      dir: "increase", rest: 3, restRange: [-5, 10], target: 25, targetRange: [12, 40], holdMs: 1000, ray: true,
      rules: ["trunkSide", "legForward"], difficulty: 2,
      name: { zh: "站立髋外展", en: "Standing Hip Abduction", ko: "서서 다리 옆으로 들기" },
      muscles: { zh: "臀中肌、阔筋膜张肌", en: "Gluteus medius, tensor fasciae latae", ko: "중둔근, 대퇴근막장근" },
      steps: {
        zh: ["面向摄像头站立，可扶椅背保持平衡", "一侧腿伸直，向正侧方抬起约 25–30°，脚尖朝前", "停留 1 秒后缓慢放下，躯干保持直立"],
        en: ["Face the camera, holding a chair back for balance", "Keep one leg straight and lift it directly out to the side about 25–30°, toes forward", "Hold 1 second and lower slowly, keeping your trunk upright"],
        ko: ["카메라 정면으로 서서 균형을 위해 의자 등받이를 잡습니다", "한쪽 다리를 곧게 편 채 발끝을 앞으로 하고 옆으로 약 25–30° 들어 올립니다", "1초 유지 후 천천히 내리며, 상체는 곧게 유지합니다"]
      },
      caution: {
        zh: ["髋部急性疼痛期避免", "髋关节置换术后的外展角度请遵医嘱"],
        en: ["Avoid during acute hip pain", "After hip replacement, follow your surgeon's limits on abduction"],
        ko: ["고관절 급성 통증기에는 피하세요", "인공 고관절 수술 후 외전 각도는 의사의 지시를 따르세요"]
      },
      rhythm: { zh: "抬起 2 秒 · 停留 1 秒 · 放下 2 秒", en: "Lift 2 s · hold 1 s · lower 2 s", ko: "들기 2초 · 유지 1초 · 내리기 2초" },
      camera: { zh: "正面对着摄像头，全身入镜", en: "Face the camera, whole body in frame", ko: "카메라 정면, 전신이 화면에 담기게" }
    },
    {
      id: "heel_raise", part: "ankle", view: "side", posture: "stand", signal: "footPitch", side: "auto",
      dir: "increase", rest: 2, restRange: [-10, 12], target: 25, targetRange: [15, 40], holdMs: 1000, ray: false,
      rules: ["kneeStraight", "trunkLean"], difficulty: 1,
      name: { zh: "提踵训练", en: "Heel Raise", ko: "발뒤꿈치 들기" },
      muscles: { zh: "小腿三头肌（腓肠肌、比目鱼肌）", en: "Calf muscles (gastrocnemius, soleus)", ko: "종아리 근육 (비복근, 가자미근)" },
      steps: {
        zh: ["侧对摄像头站立，双脚与肩同宽，可扶墙或椅背", "缓慢踮起脚尖至最高", "停留 1 秒后缓慢放下"],
        en: ["Stand side-on to the camera, feet shoulder-width apart, holding a wall or chair if needed", "Slowly rise up onto your toes as high as you can", "Hold 1 second, then lower slowly"],
        ko: ["카메라에 옆모습으로 서서 발을 어깨너비로 벌리고, 필요하면 벽이나 의자를 잡습니다", "발끝으로 천천히 최대한 높이 올라섭니다", "1초 유지한 뒤 천천히 내립니다"]
      },
      caution: {
        zh: ["跟腱急性炎症期避免", "平衡差者扶墙进行"],
        en: ["Avoid during acute Achilles tendon inflammation", "If your balance is poor, hold onto a wall"],
        ko: ["아킬레스건 급성 염증기에는 피하세요", "균형이 좋지 않으면 벽을 잡고 하세요"]
      },
      rhythm: { zh: "踮起 2 秒 · 停留 1 秒 · 放下 2 秒，踮起时呼气", en: "Rise 2 s · hold 1 s · lower 2 s; breathe out as you rise", ko: "올라서기 2초 · 유지 1초 · 내리기 2초, 올라설 때 숨을 내쉽니다" },
      camera: { zh: "侧对摄像头，脚尖和脚跟清晰入镜", en: "Side-on to the camera, with toes and heels clearly visible", ko: "카메라에 옆모습, 발끝과 발뒤꿈치가 잘 보이게" }
    },
    {
      id: "sit_to_stand", part: "balance", view: "side", posture: "sit", signal: "knee", side: "auto",
      dir: "increase", rest: 95, restRange: [70, 120], target: 160, targetRange: [140, 175], holdMs: 0, minRepMs: 800, ray: true,
      rules: [], difficulty: 2,
      name: { zh: "坐站训练", en: "Sit-to-Stand", ko: "앉았다 일어서기" },
      muscles: { zh: "股四头肌、臀大肌、核心肌群", en: "Quadriceps, glutes, core", ko: "대퇴사두근, 둔근, 코어" },
      steps: {
        zh: ["坐在稳固、无轮的椅子前半部，双脚平放与肩同宽", "身体稍前倾，双脚发力站起至完全直立", "再缓慢、有控制地坐下（一起一坐计 1 次）"],
        en: ["Sit near the front of a sturdy chair without wheels, feet flat and shoulder-width apart", "Lean forward slightly and push through your feet to stand fully upright", "Sit back down slowly and with control (one stand + sit = 1 rep)"],
        ko: ["바퀴 없는 튼튼한 의자 앞쪽에 앉아 발을 어깨너비로 바닥에 둡니다", "상체를 약간 숙이고 발로 밀어 완전히 일어섭니다", "천천히 조절하며 다시 앉습니다 (일어섰다 앉기 = 1회)"]
      },
      caution: {
        zh: ["椅子靠墙放置，防止滑动", "血压不稳或易头晕者请在他人陪同下进行"],
        en: ["Put the chair against a wall so it can't slide", "If your blood pressure is unstable or you get dizzy easily, have someone with you"],
        ko: ["의자가 밀리지 않도록 벽에 붙여 두세요", "혈압이 불안정하거나 어지럼증이 잦으면 보호자와 함께 하세요"]
      },
      rhythm: { zh: "站起 2 秒 · 坐下 2 秒，站起时呼气", en: "Stand 2 s · sit 2 s; breathe out as you stand", ko: "일어서기 2초 · 앉기 2초, 일어설 때 숨을 내쉽니다" },
      camera: { zh: "侧对摄像头，人和椅子完整入镜", en: "Side-on to the camera with you and the chair in frame", ko: "카메라에 옆모습, 사람과 의자가 모두 보이게" }
    },
    {
      id: "march", part: "balance", view: "side", posture: "stand", signal: "hipFlex", side: "auto",
      dir: "increase", rest: 5, restRange: [-5, 20], target: 60, targetRange: [40, 90], holdMs: 0, minRepMs: 400, ray: true,
      rules: ["leanBack"], difficulty: 1,
      name: { zh: "原地高抬腿", en: "Marching in Place", ko: "제자리 무릎 들기" },
      muscles: { zh: "髂腰肌、股四头肌、核心肌群", en: "Hip flexors, quadriceps, core", ko: "장요근, 대퇴사두근, 코어" },
      steps: {
        zh: ["侧对摄像头站立，可扶椅背", "交替抬起双膝，尽量接近髋部高度", "上身保持挺直，节奏平稳（每抬一次计 1 次）"],
        en: ["Stand side-on to the camera, holding a chair back if needed", "Lift your knees alternately, as close to hip height as you can", "Keep your trunk upright and the rhythm steady (each lift counts as 1)"],
        ko: ["카메라에 옆모습으로 서서 필요하면 의자 등받이를 잡습니다", "무릎을 번갈아 가며 엉덩이 높이에 가깝게 들어 올립니다", "상체를 곧게 세우고 일정한 리듬으로 합니다 (한 번 들 때마다 1회)"]
      },
      caution: {
        zh: ["平衡较差者扶稳椅背进行", "从低抬腿开始，循序渐进"],
        en: ["Hold a chair firmly if your balance is poor", "Start with low knee lifts and progress gradually"],
        ko: ["균형이 좋지 않으면 의자를 단단히 잡으세요", "낮게 시작해서 점차 높여 가세요"]
      },
      rhythm: { zh: "抬腿 1 秒 · 放下 1 秒，自然呼吸", en: "Lift 1 s · lower 1 s; breathe normally", ko: "들기 1초 · 내리기 1초, 자연스럽게 호흡" },
      camera: { zh: "侧对摄像头，全身入镜", en: "Side-on to the camera, whole body in frame", ko: "카메라에 옆모습, 전신이 화면에 담기게" }
    }
  ];

  /* ---------- 病症康复方案：[动作, 组数, 每组次数, 目标角度(可选)] ---------- */
  const PLANS = [
    {
      id: "frozen_shoulder", icon: "shoulder",
      name: { zh: "肩周炎", en: "Frozen Shoulder", ko: "오십견" },
      disease: { zh: "肩周炎 / 肩关节术后恢复期", en: "Frozen shoulder / recovery after shoulder surgery", ko: "오십견 / 어깨 수술 후 회복기" },
      tip: { zh: "以恢复肩关节活动度为主，在无痛或微痛范围内逐步加大角度。", en: "Focus on restoring shoulder range of motion, increasing the angle gradually within a pain-free or mildly uncomfortable range.", ko: "어깨 가동 범위 회복이 목표이며, 통증이 없거나 약간 불편한 범위 안에서 각도를 점차 늘립니다." },
      stages: {
        early: [["shoulder_flex", 2, 10, 80], ["shoulder_abd", 2, 10, 70], ["elbow_flex", 2, 10]],
        mid: [["shoulder_flex", 3, 12, 110], ["shoulder_abd", 3, 12, 90], ["arm_raise", 3, 10, 130]],
        late: [["shoulder_flex", 4, 15, 140], ["shoulder_abd", 3, 15, 110], ["arm_raise", 3, 15, 150]]
      }
    },
    {
      id: "knee_oa", icon: "knee",
      name: { zh: "膝关节炎", en: "Knee Osteoarthritis", ko: "무릎 관절염" },
      disease: { zh: "膝骨关节炎 / 膝关节术后", en: "Knee osteoarthritis / after knee surgery", ko: "무릎 골관절염 / 무릎 수술 후" },
      tip: { zh: "以强化股四头肌、改善膝关节稳定性为主，避免在疼痛下深蹲。", en: "Focus on strengthening the quadriceps and knee stability; avoid deep squats through pain.", ko: "대퇴사두근 강화와 무릎 안정성 향상이 목표이며, 통증을 참으며 깊게 앉지 마세요." },
      stages: {
        early: [["knee_ext_seated", 2, 10, 150], ["knee_flex_stand", 2, 10, 110], ["slr", 2, 10, 30]],
        mid: [["knee_ext_seated", 3, 15, 160], ["slr", 3, 12, 40], ["wall_squat", 3, 10, 120], ["heel_raise", 2, 12]],
        late: [["wall_squat", 4, 12, 100], ["slr", 4, 15, 45], ["knee_flex_stand", 3, 15, 90], ["heel_raise", 3, 15]]
      }
    },
    {
      id: "low_back", icon: "back",
      name: { zh: "腰肌劳损", en: "Low Back Pain", ko: "요통" },
      disease: { zh: "下背痛 / 腰肌劳损恢复期", en: "Low back pain / lumbar strain recovery", ko: "허리 통증 / 요부 염좌 회복기" },
      tip: { zh: "以激活臀肌与核心、稳定腰椎为主，避免腰部过度反弓。", en: "Focus on activating glutes and core to stabilise the lumbar spine; avoid over-arching.", ko: "둔근과 코어를 활성화해 요추를 안정시키는 것이 목표이며, 허리를 과도하게 젖히지 마세요." },
      stages: {
        early: [["glute_bridge", 2, 10, 160], ["knee_flex_stand", 2, 10, 110]],
        mid: [["glute_bridge", 3, 12, 165], ["slr", 3, 12, 40], ["hip_abd", 3, 12, 25]],
        late: [["glute_bridge", 4, 15, 170], ["slr", 4, 15, 45], ["hip_abd", 3, 15, 30], ["heel_raise", 3, 15]]
      }
    },
    {
      id: "neck_shoulder", icon: "neck",
      name: { zh: "颈肩僵硬", en: "Neck & Shoulder Stiffness", ko: "목·어깨 뻣뻣함" },
      disease: { zh: "颈椎病 / 颈肩僵硬", en: "Cervical spondylosis / stiff neck and shoulders", ko: "경추 질환 / 목·어깨 결림" },
      tip: { zh: "动作缓慢柔和，配合肩部活动放松颈肩；出现头晕或手麻立即停止。", en: "Move slowly and gently, combining neck and shoulder mobility; stop at once if you feel dizzy or get hand numbness.", ko: "천천히 부드럽게 움직이며 목과 어깨를 함께 풀어 줍니다. 어지럽거나 손이 저리면 즉시 멈추세요." },
      stages: {
        early: [["neck_tilt", 2, 8, 20], ["shoulder_flex", 2, 10, 90]],
        mid: [["neck_tilt", 3, 10, 25], ["shoulder_abd", 3, 12, 90], ["shoulder_flex", 3, 12, 120]],
        late: [["neck_tilt", 3, 12, 30], ["arm_raise", 3, 15, 150], ["shoulder_abd", 3, 15, 100]]
      }
    },
    {
      id: "post_op", icon: "surgery",
      name: { zh: "下肢术后", en: "Lower-Limb Post-op", ko: "하지 수술 후" },
      disease: { zh: "骨科下肢术后恢复期（膝、髋）", en: "Recovery after lower-limb orthopaedic surgery (knee, hip)", ko: "하지 정형외과 수술 후 회복기 (무릎, 고관절)" },
      tip: { zh: "请在主治医生或治疗师确认的阶段与负重范围内训练。", en: "Train only within the stage and weight-bearing limits confirmed by your surgeon or therapist.", ko: "담당 의사나 치료사가 확인한 단계와 체중 부하 범위 안에서만 운동하세요." },
      stages: {
        early: [["knee_ext_seated", 2, 10, 140], ["glute_bridge", 2, 10, 155], ["slr", 2, 10, 30]],
        mid: [["knee_ext_seated", 3, 12, 160], ["knee_flex_stand", 3, 12, 100], ["glute_bridge", 3, 12, 165], ["hip_abd", 3, 12, 20]],
        late: [["glute_bridge", 4, 15, 170], ["hip_abd", 3, 15, 25], ["wall_squat", 3, 10, 110], ["sit_to_stand", 3, 10]]
      }
    },
    {
      id: "fall_prev", icon: "balance",
      name: { zh: "防跌倒 · 下肢力量", en: "Fall Prevention", ko: "낙상 예방" },
      disease: { zh: "中老年平衡与下肢力量下降", en: "Reduced balance and leg strength in older adults", ko: "중장년층의 균형 및 하지 근력 저하" },
      tip: { zh: "以坐站、提踵、高抬腿提升下肢力量与平衡；训练时身边应有可扶的稳固物体。", en: "Build leg strength and balance with sit-to-stands, heel raises and marching; always have something sturdy to hold.", ko: "앉았다 일어서기, 발뒤꿈치 들기, 제자리 무릎 들기로 하지 근력과 균형을 키웁니다. 항상 잡을 수 있는 튼튼한 물건을 곁에 두세요." },
      stages: {
        early: [["sit_to_stand", 2, 8], ["heel_raise", 2, 10, 20], ["march", 2, 20, 45]],
        mid: [["sit_to_stand", 3, 10], ["heel_raise", 3, 12, 25], ["hip_abd", 3, 10, 20], ["march", 3, 30, 60]],
        late: [["sit_to_stand", 3, 15], ["heel_raise", 3, 15, 30], ["hip_abd", 3, 15, 25], ["wall_squat", 3, 10, 110], ["march", 3, 40, 70]]
      }
    },
    {
      id: "general", icon: "general",
      name: { zh: "通用调理", en: "General Conditioning", ko: "일반 컨디셔닝" },
      disease: { zh: "其他不适 / 综合调理", en: "Other discomfort / general conditioning", ko: "기타 불편감 / 전반적 컨디션 관리" },
      tip: { zh: "全身性基础训练，适合日常保持活动度与力量。", en: "Whole-body basics for keeping mobility and strength day to day.", ko: "일상에서 가동성과 근력을 유지하기 위한 전신 기본 운동입니다." },
      stages: {
        early: [["shoulder_flex", 2, 10, 90], ["wall_squat", 2, 8, 130], ["heel_raise", 2, 10]],
        mid: [["arm_raise", 3, 12, 140], ["wall_squat", 3, 10, 115], ["hip_abd", 3, 12]],
        late: [["arm_raise", 3, 15, 155], ["wall_squat", 4, 12, 100], ["heel_raise", 4, 15, 30], ["glute_bridge", 3, 12, 168]]
      }
    }
  ];

  /* ---------- 关节活动度（ROM）测量项目：AAOS 正常参考值 ---------- */
  const ROM = [
    { id: "shoulder_flex", demo: "shoulder_flex", view: "side", metric: "armElev", normal: 180, name: { zh: "肩关节前屈", en: "Shoulder flexion", ko: "어깨 굴곡" } },
    { id: "shoulder_abd", demo: "shoulder_abd", view: "front", metric: "armElev", normal: 180, name: { zh: "肩关节外展", en: "Shoulder abduction", ko: "어깨 외전" } },
    { id: "elbow_flex", demo: "elbow_flex", view: "front", metric: "elbowFlex", normal: 150, name: { zh: "肘关节屈曲", en: "Elbow flexion", ko: "팔꿈치 굴곡" } },
    { id: "hip_flex", demo: "march", view: "side", metric: "hipFlex", normal: 120, name: { zh: "髋关节屈曲", en: "Hip flexion", ko: "고관절 굴곡" } },
    { id: "hip_abd", demo: "hip_abd", view: "front", metric: "legAbd", normal: 45, name: { zh: "髋关节外展", en: "Hip abduction", ko: "고관절 외전" } },
    { id: "knee_flex", demo: "knee_flex_stand", view: "side", metric: "kneeFlex", normal: 135, name: { zh: "膝关节屈曲", en: "Knee flexion", ko: "무릎 굴곡" } },
    { id: "neck_tilt", demo: "neck_tilt", view: "front", metric: "neckTilt", normal: 45, name: { zh: "颈椎侧屈", en: "Neck lateral flexion", ko: "목 측면 굴곡" } }
  ];

  const byId = id => EX.find(e => e.id === id) || null;
  const planById = id => PLANS.find(p => p.id === id) || null;
  /* 取当前语言文案（缺失时回退中文） */
  const tx = (o, lang) => (o == null ? "" : typeof o === "string" ? o : (o[lang || (TP.LANG && TP.LANG.current) || "zh"] || o.zh));

  TP.REHAB = { EX, PLANS, ROM, byId, planById, tx, STAGES: ["early", "mid", "late"] };
})();
