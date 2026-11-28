/* FitFuel exercise library — FF.data.exercises, FF.data.muscles, FF.data.equipment, FF.data.exerciseById */
(function () {
  'use strict';
  window.FF = window.FF || {};
  FF.data = FF.data || {};

  FF.data.muscles = [
    'chest',
    'back',
    'shoulders',
    'biceps',
    'triceps',
    'forearms',
    'traps',
    'abs',
    'obliques',
    'lower back',
    'quads',
    'hamstrings',
    'glutes',
    'calves',
    'hip flexors',
    'adductors',
    'abductors',
    'neck',
    'full body',
    'cardio'
  ];

  FF.data.equipment = [
    'barbell',
    'dumbbell',
    'kettlebell',
    'cable',
    'machine',
    'smith machine',
    'ez bar',
    'trap bar',
    'landmine',
    'plate',
    'bodyweight',
    'band',
    'medicine ball',
    'stability ball',
    'ab wheel',
    'pull-up bar',
    'bench',
    'box',
    'trx',
    'foam roller',
    'jump rope',
    'battle ropes',
    'sled',
    'sandbag',
    'tire',
    'treadmill',
    'bike',
    'rower',
    'pool',
    'none'
  ];

  FF.data.exercises = [
    {
      id: 'barbell-bench-press',
      name: 'Barbell Bench Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Lie on a flat bench with your eyes under the bar and feet planted firmly on the floor.',
        'Grip the bar slightly wider than shoulder width, squeeze your shoulder blades together and unrack it.',
        'Lower the bar under control to the middle of your chest, keeping elbows at roughly 45 degrees.',
        'Press the bar back up and slightly toward your face until your arms are straight.'
      ],
      tips: [
        'Keep a slight arch in your upper back and your glutes on the bench.',
        'Use a spotter or safety pins when working near your limit.'
      ]
    },
    {
      id: 'incline-barbell-bench-press',
      name: 'Incline Barbell Bench Press',
      muscle: 'chest',
      secondary: ['shoulders', 'triceps'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Set a bench to 30-45 degrees and lie back with the bar over your upper chest.',
        'Take a grip just outside shoulder width and unrack with straight arms.',
        'Lower the bar to the top of your chest just below the collarbone.',
        'Drive the bar up in a straight line until your elbows lock out.'
      ],
      tips: [
        'A lower incline keeps more emphasis on the chest and less on the front delts.'
      ]
    },
    {
      id: 'decline-barbell-bench-press',
      name: 'Decline Barbell Bench Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Secure your legs under the pads of a decline bench and lie back.',
        'Unrack the bar with a medium grip and hold it over your lower chest.',
        'Lower the bar to the bottom of your sternum with control.',
        'Press back to the start, keeping your wrists stacked over your elbows.'
      ],
      tips: [
        'Have a spotter hand you the bar since unracking from a decline is awkward.'
      ]
    },
    {
      id: 'close-grip-bench-press',
      name: 'Close-Grip Bench Press',
      muscle: 'triceps',
      secondary: ['chest', 'shoulders'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Lie on a flat bench and grip the bar with hands about shoulder width apart.',
        'Unrack and hold the bar over your lower chest with arms straight.',
        'Lower the bar while keeping your elbows tucked close to your torso.',
        'Press up by extending your elbows until your arms are locked out.'
      ],
      tips: [
        'Hands too close together strains the wrists; shoulder width is plenty.'
      ]
    },
    {
      id: 'dumbbell-bench-press',
      name: 'Dumbbell Bench Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Sit on a flat bench with dumbbells on your thighs, then lie back and bring them to chest level.',
        'Press the dumbbells up until your arms are straight, palms facing your feet.',
        'Lower them slowly until your elbows are slightly below the bench.',
        'Press back up, letting the dumbbells drift slightly together at the top.'
      ],
      tips: [
        'Dumbbells let each side work independently, which helps fix strength imbalances.'
      ]
    },
    {
      id: 'incline-dumbbell-press',
      name: 'Incline Dumbbell Press',
      muscle: 'chest',
      secondary: ['shoulders', 'triceps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Set the bench to about 30 degrees and lie back holding dumbbells at shoulder level.',
        'Press the weights up over your upper chest until your arms are extended.',
        'Lower them in a controlled arc until you feel a stretch across your chest.',
        'Drive back up without clanking the dumbbells together.'
      ],
      tips: [
        'Keep your shoulder blades pinned back throughout each rep.'
      ]
    },
    {
      id: 'decline-dumbbell-press',
      name: 'Decline Dumbbell Press',
      muscle: 'chest',
      secondary: ['triceps'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Lock your legs into a decline bench and lie back with dumbbells at chest level.',
        'Press the dumbbells up over your lower chest.',
        'Lower them slowly to the sides of your lower chest.',
        'Press back up to full extension.'
      ],
      tips: [
        'Bring the dumbbells to your chest before sitting up at the end of the set.'
      ]
    },
    {
      id: 'dumbbell-fly',
      name: 'Dumbbell Fly',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on a flat bench with dumbbells held over your chest, palms facing each other.',
        'With a soft bend in your elbows, open your arms out wide in an arc.',
        'Lower until you feel a deep stretch in your chest, without going past shoulder level.',
        'Squeeze your chest to bring the weights back together over your sternum.'
      ],
      tips: [
        'Think of hugging a big tree rather than pressing.',
        'Choose lighter weights than for presses; the lever arm is long.'
      ]
    },
    {
      id: 'incline-dumbbell-fly',
      name: 'Incline Dumbbell Fly',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on a bench set to 30 degrees with dumbbells above your upper chest.',
        'Keep a slight bend in your elbows and lower the weights out to the sides.',
        'Stop when your upper arms are roughly level with the bench.',
        'Bring the dumbbells back up along the same arc.'
      ],
      tips: [
        'Keep the elbow angle fixed so the chest, not the arms, does the work.'
      ]
    },
    {
      id: 'cable-crossover',
      name: 'Cable Crossover',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Set both pulleys high and grab a handle in each hand, stepping forward into a staggered stance.',
        'Lean slightly forward with arms open and elbows softly bent.',
        'Pull the handles down and together in front of your hips.',
        'Squeeze for a moment, then let your arms return slowly to the start.'
      ],
      tips: [
        'Adjust the pulley height to change which part of the chest is emphasized.'
      ]
    },
    {
      id: 'low-to-high-cable-fly',
      name: 'Low-to-High Cable Fly',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Set the pulleys at the lowest position and hold a handle in each hand.',
        'Stand in the middle with a slight forward lean and arms down by your sides.',
        'Sweep the handles up and together until they meet at chin height.',
        'Lower slowly back to the start position.'
      ],
      tips: [
        'This variation targets the upper chest fibers.'
      ]
    },
    {
      id: 'machine-chest-press',
      name: 'Machine Chest Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Adjust the seat so the handles line up with the middle of your chest.',
        'Grip the handles and press forward until your arms are extended.',
        'Return slowly until you feel a stretch across your chest.',
        'Keep your back against the pad throughout the set.'
      ],
      tips: [
        'Machines are a great way to train to failure safely without a spotter.'
      ]
    },
    {
      id: 'pec-deck-fly',
      name: 'Pec Deck Fly',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit with your back flat against the pad and adjust the seat so the handles are at chest height.',
        'Place your forearms or hands on the handles with elbows slightly bent.',
        'Bring the handles together in front of your chest.',
        'Control the return until you feel a stretch, then repeat.'
      ],
      tips: [
        'Avoid letting the weight stack slam between reps.'
      ]
    },
    {
      id: 'push-up',
      name: 'Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders', 'abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.8,
      instructions: [
        'Start in a high plank with hands slightly wider than shoulders and body in a straight line.',
        'Bend your elbows to lower your chest toward the floor.',
        'Stop just above the floor with elbows at about 45 degrees from your torso.',
        'Push the floor away to return to the plank position.'
      ],
      tips: [
        'Squeeze your glutes and brace your abs to avoid sagging hips.',
        'Elevate your hands on a bench to make it easier.'
      ]
    },
    {
      id: 'knee-push-up',
      name: 'Knee Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Kneel on a mat and place your hands slightly wider than your shoulders.',
        'Walk your hands forward until your body forms a straight line from knees to head.',
        'Lower your chest toward the floor by bending your elbows.',
        'Press back up until your arms are straight.'
      ],
      tips: [
        'Progress to full push-ups once you can do 15 clean reps.'
      ]
    },
    {
      id: 'incline-push-up',
      name: 'Incline Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Place your hands on a sturdy bench, box or countertop slightly wider than shoulders.',
        'Step your feet back so your body is straight from head to heels.',
        'Lower your chest to the edge of the surface.',
        'Push back up to full arm extension.'
      ],
      tips: [
        'The higher the surface, the easier the movement.'
      ]
    },
    {
      id: 'decline-push-up',
      name: 'Decline Push-Up',
      muscle: 'chest',
      secondary: ['shoulders', 'triceps'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Place your feet on a bench or box and your hands on the floor under your shoulders.',
        'Brace your core so your body forms a straight line.',
        'Lower your chest toward the floor with control.',
        'Press back up until your arms are straight.'
      ],
      tips: [
        'Raising the feet shifts emphasis toward the upper chest and shoulders.'
      ]
    },
    {
      id: 'diamond-push-up',
      name: 'Diamond Push-Up',
      muscle: 'triceps',
      secondary: ['chest', 'shoulders'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Get into a plank with your hands together under your chest, thumbs and index fingers forming a diamond.',
        'Keep your elbows close to your sides as you lower your chest toward your hands.',
        'Pause just above your hands.',
        'Press back up to the start.'
      ],
      tips: [
        'Drop to your knees if you cannot keep your hips level.'
      ]
    },
    {
      id: 'wide-push-up',
      name: 'Wide Push-Up',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.8,
      instructions: [
        'Set up in a plank with hands placed well outside shoulder width.',
        'Lower your chest toward the floor while keeping your body rigid.',
        'Go as low as your shoulders comfortably allow.',
        'Press back up to the starting plank.'
      ],
      tips: [
        'Do not let your elbows flare straight out to 90 degrees.'
      ]
    },
    {
      id: 'archer-push-up',
      name: 'Archer Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders', 'abs'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Start in a very wide push-up position with fingers pointing slightly outward.',
        'Shift your weight toward one hand, bending that elbow while the other arm straightens.',
        'Lower until your chest is near the working hand.',
        'Push back to the center and repeat on the other side.'
      ],
      tips: [
        'This is a stepping stone toward the one-arm push-up.'
      ]
    },
    {
      id: 'clap-push-up',
      name: 'Clap Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Start in a standard push-up position.',
        'Lower your chest, then push up explosively so your hands leave the floor.',
        'Clap quickly in midair and get your hands back under your shoulders.',
        'Land with soft elbows and go straight into the next rep.'
      ],
      tips: [
        'Master regular explosive push-ups before adding the clap.'
      ]
    },
    {
      id: 'chest-dip',
      name: 'Chest Dip',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Grip parallel bars and lift yourself up with arms straight.',
        'Lean your torso forward and let your elbows flare slightly.',
        'Lower until your shoulders are just below your elbows.',
        'Press back up to full lockout.'
      ],
      tips: [
        'The forward lean is what shifts the work from triceps to chest.'
      ]
    },
    {
      id: 'svend-press',
      name: 'Svend Press',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand tall and squeeze a light plate or dumbbell between your palms at chest height.',
        'Press the weight straight out in front of you while squeezing your hands together.',
        'Pause with arms extended.',
        'Bring the weight back to your chest without relaxing the squeeze.'
      ],
      tips: [
        'The constant inward pressure is what makes this exercise effective.'
      ]
    },
    {
      id: 'smith-machine-bench-press',
      name: 'Smith Machine Bench Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Position a flat bench so the bar lines up with your mid-chest.',
        'Grip the bar slightly wider than shoulders and rotate it to unhook.',
        'Lower the bar to your chest under control.',
        'Press up to full extension and re-rack by rotating your wrists.'
      ],
      tips: [
        'Set the safety stops just above chest height.'
      ]
    },
    {
      id: 'smith-machine-incline-press',
      name: 'Smith Machine Incline Press',
      muscle: 'chest',
      secondary: ['shoulders', 'triceps'],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Place an incline bench under the Smith bar so the bar meets your upper chest.',
        'Unhook the bar with a grip just wider than shoulder width.',
        'Lower it slowly to your upper chest.',
        'Press back up and lock out.'
      ],
      tips: [
        'The fixed path lets you focus purely on pushing.'
      ]
    },
    {
      id: 'landmine-press',
      name: 'Landmine Press',
      muscle: 'shoulders',
      secondary: ['chest', 'triceps', 'abs'],
      equipment: 'landmine',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Load one end of a barbell anchored in a landmine and hold the sleeve at shoulder height.',
        'Stand in a staggered stance and brace your core.',
        'Press the bar up and forward until your arm is fully extended.',
        'Lower it back to your shoulder with control.'
      ],
      tips: [
        'The angled path is often friendlier on cranky shoulders than overhead pressing.'
      ]
    },
    {
      id: 'dumbbell-pullover',
      name: 'Dumbbell Pullover',
      muscle: 'chest',
      secondary: ['back', 'triceps'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie across or along a bench holding one dumbbell with both hands over your chest.',
        'Keep a slight bend in your elbows and lower the weight back behind your head.',
        'Stop when you feel a stretch through your chest and lats.',
        'Pull the dumbbell back over your chest using the same arc.'
      ],
      tips: [
        'Keep your hips low and your core braced to protect your lower back.'
      ]
    },
    {
      id: 'floor-press',
      name: 'Dumbbell Floor Press',
      muscle: 'chest',
      secondary: ['triceps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie on the floor with knees bent and a dumbbell in each hand at chest level.',
        'Press the dumbbells straight up until your arms are extended.',
        'Lower until your upper arms lightly touch the floor.',
        'Pause briefly, then press again.'
      ],
      tips: [
        'The floor limits range of motion, which is useful for shoulder-friendly pressing.'
      ]
    },
    {
      id: 'band-chest-press',
      name: 'Resistance Band Chest Press',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Anchor a band behind you at chest height and hold a handle in each hand.',
        'Step forward to create tension and stand in a split stance.',
        'Press the handles forward until your arms are straight.',
        'Return slowly, keeping tension on the band.'
      ],
      tips: [
        'Step farther from the anchor to increase resistance.'
      ]
    },
    {
      id: 'barbell-deadlift',
      name: 'Barbell Deadlift',
      muscle: 'back',
      secondary: ['hamstrings', 'glutes', 'lower back', 'traps', 'forearms'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Stand with feet hip width apart and the bar over the middle of your feet.',
        'Hinge at the hips and grip the bar just outside your legs.',
        'Flatten your back, pull the slack out of the bar and brace your core.',
        'Drive through the floor, extending your hips and knees together until you stand tall.',
        'Lower the bar by pushing your hips back, keeping it close to your legs.'
      ],
      tips: [
        'Keep the bar in contact with your legs the whole way.',
        'Never round your lower back to reach the bar.'
      ]
    },
    {
      id: 'sumo-deadlift',
      name: 'Sumo Deadlift',
      muscle: 'glutes',
      secondary: ['hamstrings', 'quads', 'back', 'adductors'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Take a wide stance with toes pointed out and the bar over your mid-foot.',
        'Grip the bar inside your knees with arms hanging straight down.',
        'Push your knees out, lift your chest and brace.',
        'Drive your feet apart into the floor to stand up with the bar.',
        'Return the bar to the floor under control.'
      ],
      tips: [
        'Think of spreading the floor apart with your feet.'
      ]
    },
    {
      id: 'romanian-deadlift',
      name: 'Romanian Deadlift',
      muscle: 'hamstrings',
      secondary: ['glutes', 'lower back', 'forearms'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand tall holding a barbell at hip level with an overhand grip.',
        'Soften your knees and push your hips back while the bar slides down your thighs.',
        'Lower until you feel a strong hamstring stretch, usually just below the knees.',
        'Drive your hips forward to return to standing.'
      ],
      tips: [
        'Your knees should barely bend; this is a hip hinge, not a squat.'
      ]
    },
    {
      id: 'trap-bar-deadlift',
      name: 'Trap Bar Deadlift',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings', 'back', 'traps'],
      equipment: 'trap bar',
      level: 'beginner',
      type: 'strength',
      met: 6,
      instructions: [
        'Step inside the trap bar with feet hip width apart.',
        'Squat down and grab the handles with a neutral grip.',
        'Brace your core and keep your chest up.',
        'Stand up by pushing the floor away until your hips and knees are locked.',
        'Lower the bar back down with control.'
      ],
      tips: [
        'The centered load makes this deadlift variation easier to learn.'
      ]
    },
    {
      id: 'bent-over-barbell-row',
      name: 'Bent-Over Barbell Row',
      muscle: 'back',
      secondary: ['biceps', 'lower back', 'traps'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold a barbell with an overhand grip slightly wider than shoulders.',
        'Hinge forward until your torso is roughly 45 degrees, knees slightly bent.',
        'Pull the bar toward your lower ribs, driving your elbows back.',
        'Lower the bar until your arms are straight again.'
      ],
      tips: [
        'Keep your torso still; if you need to heave, the weight is too heavy.'
      ]
    },
    {
      id: 'pendlay-row',
      name: 'Pendlay Row',
      muscle: 'back',
      secondary: ['traps', 'biceps', 'lower back'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 5.5,
      instructions: [
        'Set up with the bar on the floor and your torso nearly parallel to the ground.',
        'Grip the bar just outside shoulder width with a flat back.',
        'Explosively row the bar to your lower chest.',
        'Return the bar to the floor and reset before the next rep.'
      ],
      tips: [
        'Each rep starts from a dead stop, which builds raw pulling power.'
      ]
    },
    {
      id: 'one-arm-dumbbell-row',
      name: 'One-Arm Dumbbell Row',
      muscle: 'back',
      secondary: ['biceps', 'shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Place one knee and the same-side hand on a flat bench.',
        'Hold a dumbbell in the other hand with your arm hanging straight down.',
        'Pull the dumbbell toward your hip, keeping your elbow close to your body.',
        'Lower it slowly until your arm is fully extended.'
      ],
      tips: [
        'Pull with your elbow, not your hand, to feel the lats working.'
      ]
    },
    {
      id: 'chest-supported-dumbbell-row',
      name: 'Chest-Supported Dumbbell Row',
      muscle: 'back',
      secondary: ['biceps', 'traps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Lie face down on an incline bench holding a dumbbell in each hand.',
        'Let your arms hang straight down beneath your shoulders.',
        'Row the dumbbells up, squeezing your shoulder blades together.',
        'Lower them back down slowly.'
      ],
      tips: [
        'The bench removes lower-back strain so you can focus on the upper back.'
      ]
    },
    {
      id: 't-bar-row',
      name: 'T-Bar Row',
      muscle: 'back',
      secondary: ['biceps', 'traps', 'lower back'],
      equipment: 'landmine',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Straddle a landmine bar and attach a close-grip handle under the plates.',
        'Hinge forward with a flat back and grab the handle.',
        'Row the weight toward your chest, squeezing your shoulder blades.',
        'Lower until your arms are straight.'
      ],
      tips: [
        'Keep your chest up and avoid rounding your spine.'
      ]
    },
    {
      id: 'seated-cable-row',
      name: 'Seated Cable Row',
      muscle: 'back',
      secondary: ['biceps', 'traps'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Sit at a cable row station with feet on the platform and knees slightly bent.',
        'Grab the handle and sit tall with arms extended.',
        'Pull the handle to your stomach, driving your elbows back.',
        'Extend your arms slowly to return.'
      ],
      tips: [
        'Avoid rocking your torso back and forth to move the weight.'
      ]
    },
    {
      id: 'lat-pulldown',
      name: 'Lat Pulldown',
      muscle: 'back',
      secondary: ['biceps', 'shoulders'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Sit at the pulldown machine and secure your thighs under the pads.',
        'Grip the bar wider than shoulder width with palms facing away.',
        'Pull the bar down to your upper chest while leaning back slightly.',
        'Let the bar rise slowly until your arms are straight.'
      ],
      tips: [
        'Lead with your elbows and think about pulling them into your back pockets.'
      ]
    },
    {
      id: 'close-grip-lat-pulldown',
      name: 'Close-Grip Lat Pulldown',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Attach a V-handle to the pulldown cable and sit with thighs secured.',
        'Hold the handle with palms facing each other and arms extended overhead.',
        'Pull the handle down to your upper chest.',
        'Return slowly to full extension.'
      ],
      tips: [
        'The neutral grip lets the biceps assist, often allowing heavier loads.'
      ]
    },
    {
      id: 'straight-arm-pulldown',
      name: 'Straight-Arm Pulldown',
      muscle: 'back',
      secondary: ['shoulders', 'triceps'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand facing a high pulley holding a straight bar or rope with arms extended.',
        'Hinge slightly forward with a soft bend in your elbows.',
        'Sweep the bar down in an arc until it reaches your thighs.',
        'Let it rise back to head height under control.'
      ],
      tips: [
        'Keep your arms straight so the lats do the work instead of the triceps.'
      ]
    },
    {
      id: 'pull-up',
      name: 'Pull-Up',
      muscle: 'back',
      secondary: ['biceps', 'forearms'],
      equipment: 'pull-up bar',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Hang from a bar with an overhand grip slightly wider than shoulders.',
        'Pull your shoulder blades down and back to start the movement.',
        'Pull yourself up until your chin clears the bar.',
        'Lower yourself all the way to a dead hang.'
      ],
      tips: [
        'Avoid kipping or swinging unless you are training it deliberately.',
        'Use a band or assisted machine if you cannot yet complete full reps.'
      ]
    },
    {
      id: 'chin-up',
      name: 'Chin-Up',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'pull-up bar',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Hang from a bar with palms facing you and hands shoulder width apart.',
        'Brace your core and pull your chest toward the bar.',
        'Continue until your chin is over the bar.',
        'Lower slowly to a full hang.'
      ],
      tips: [
        'Chin-ups usually feel easier than pull-ups due to more biceps involvement.'
      ]
    },
    {
      id: 'neutral-grip-pull-up',
      name: 'Neutral-Grip Pull-Up',
      muscle: 'back',
      secondary: ['biceps', 'forearms'],
      equipment: 'pull-up bar',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Grab parallel handles with palms facing each other.',
        'Hang with arms straight and core tight.',
        'Pull up until your chin is above the handles.',
        'Lower back down under control.'
      ],
      tips: [
        'This grip is often the most comfortable for the elbows and shoulders.'
      ]
    },
    {
      id: 'assisted-pull-up',
      name: 'Assisted Pull-Up',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Select the counterweight on the assisted pull-up machine and kneel on the pad.',
        'Grip the handles with an overhand grip.',
        'Pull yourself up until your chin passes the handles.',
        'Lower slowly to full arm extension.'
      ],
      tips: [
        'Reduce the assistance gradually as you get stronger.'
      ]
    },
    {
      id: 'band-assisted-pull-up',
      name: 'Band-Assisted Pull-Up',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Loop a resistance band over a pull-up bar and place a foot or knee in it.',
        'Grip the bar with an overhand grip.',
        'Pull up until your chin clears the bar.',
        'Lower yourself under control to a full hang.'
      ],
      tips: [
        'Use thinner bands over time to progress toward unassisted reps.'
      ]
    },
    {
      id: 'inverted-row',
      name: 'Inverted Row',
      muscle: 'back',
      secondary: ['biceps', 'abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Set a bar at waist height in a rack and lie underneath it.',
        'Grip the bar slightly wider than shoulders with your body straight and heels on the floor.',
        'Pull your chest up to the bar, squeezing your shoulder blades.',
        'Lower until your arms are straight.'
      ],
      tips: [
        'Bend your knees to make it easier, or elevate your feet to make it harder.'
      ]
    },
    {
      id: 'trx-row',
      name: 'Suspension Trainer Row',
      muscle: 'back',
      secondary: ['biceps', 'abs'],
      equipment: 'trx',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Hold the suspension trainer handles and lean back with arms extended.',
        'Keep your body in a straight line from head to heels.',
        'Pull your chest up toward the handles.',
        'Lower back down with control.'
      ],
      tips: [
        'Walk your feet forward to increase difficulty.'
      ]
    },
    {
      id: 'machine-row',
      name: 'Machine Row',
      muscle: 'back',
      secondary: ['biceps', 'traps'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Adjust the seat so the handles are at chest height and place your chest on the pad.',
        'Grab the handles with arms extended.',
        'Row the handles toward your torso, squeezing your shoulder blades.',
        'Return slowly to the start.'
      ],
      tips: [
        'Pause briefly at the squeeze to maximize upper-back engagement.'
      ]
    },
    {
      id: 'band-pull-apart',
      name: 'Band Pull-Apart',
      muscle: 'shoulders',
      secondary: ['back', 'traps'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 2.8,
      instructions: [
        'Hold a light band in front of your chest with arms straight and hands shoulder width apart.',
        'Pull the band apart by moving your hands out to the sides.',
        'Squeeze your shoulder blades together when the band touches your chest.',
        'Return slowly to the start.'
      ],
      tips: [
        'A great warm-up for any pressing day.'
      ]
    },
    {
      id: 'meadows-row',
      name: 'Meadows Row',
      muscle: 'back',
      secondary: ['biceps', 'forearms'],
      equipment: 'landmine',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand perpendicular to a landmine bar and grip the end of the sleeve with one hand.',
        'Stagger your stance and hinge forward, resting your free forearm on your knee.',
        'Row the bar up, driving your elbow high and back.',
        'Lower under control to a full stretch.'
      ],
      tips: [
        'The overhand grip on the thick sleeve also challenges your grip.'
      ]
    },
    {
      id: 'renegade-row',
      name: 'Renegade Row',
      muscle: 'back',
      secondary: ['abs', 'shoulders', 'biceps'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Get into a high plank holding a dumbbell in each hand, feet wide.',
        'Row one dumbbell up to your ribs while keeping your hips square.',
        'Lower it back to the floor.',
        'Repeat on the other side.'
      ],
      tips: [
        'Widen your feet to make it easier to resist rotation.'
      ]
    },
    {
      id: 'rack-pull',
      name: 'Rack Pull',
      muscle: 'back',
      secondary: ['traps', 'glutes', 'hamstrings', 'forearms'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5.5,
      instructions: [
        'Set the bar on safety pins at about knee height.',
        'Grip the bar just outside your legs and set a flat back.',
        'Drive your hips forward to stand up with the bar.',
        'Lower it back to the pins under control.'
      ],
      tips: [
        'Useful for overloading the top portion of the deadlift.'
      ]
    },
    {
      id: 'kettlebell-row',
      name: 'Kettlebell Row',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'kettlebell',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Stand in a staggered stance holding a kettlebell, front hand resting on your knee.',
        'Hinge forward so your back is flat and let the kettlebell hang.',
        'Row it toward your hip.',
        'Lower it until your arm is straight.'
      ],
      tips: [
        'Keep your shoulders level throughout.'
      ]
    },
    {
      id: 'superman',
      name: 'Superman Hold',
      muscle: 'lower back',
      secondary: ['glutes', 'back'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie face down with arms extended overhead and legs straight.',
        'Simultaneously lift your arms, chest and legs off the floor.',
        'Hold for a moment while squeezing your glutes and back.',
        'Lower back to the floor slowly.'
      ],
      tips: [
        'Keep your neck neutral by looking at the floor.'
      ]
    },
    {
      id: 'back-extension',
      name: 'Back Extension',
      muscle: 'lower back',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Position yourself on a back extension bench with hips on the pad and ankles secured.',
        'Cross your arms over your chest and hinge down at the hips.',
        'Raise your torso until your body is in a straight line.',
        'Lower back down slowly.'
      ],
      tips: [
        'Avoid hyperextending past a straight line at the top.'
      ]
    },
    {
      id: 'good-morning',
      name: 'Good Morning',
      muscle: 'hamstrings',
      secondary: ['lower back', 'glutes'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Place a barbell on your upper back as you would for a squat.',
        'With a slight bend in your knees, push your hips back and lower your torso.',
        'Stop when your torso is nearly parallel to the floor or your hamstrings feel tight.',
        'Drive your hips forward to return upright.'
      ],
      tips: [
        'Start very light; this exercise is more demanding than it looks.'
      ]
    },
    {
      id: 'bird-dog',
      name: 'Bird Dog',
      muscle: 'lower back',
      secondary: ['abs', 'glutes', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Start on all fours with hands under shoulders and knees under hips.',
        'Extend your right arm forward and left leg back at the same time.',
        'Hold for two seconds while keeping your hips level.',
        'Return and switch sides.'
      ],
      tips: [
        'Imagine balancing a glass of water on your lower back.'
      ]
    },
    {
      id: 'reverse-hyperextension',
      name: 'Reverse Hyperextension',
      muscle: 'glutes',
      secondary: ['lower back', 'hamstrings'],
      equipment: 'machine',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie face down on a reverse hyper machine or high bench with hips at the edge.',
        'Grip the handles and let your legs hang down.',
        'Lift your legs until they are in line with your torso.',
        'Lower them back down under control.'
      ],
      tips: [
        'Squeeze your glutes at the top of every rep.'
      ]
    },
    {
      id: 'jefferson-curl',
      name: 'Jefferson Curl',
      muscle: 'lower back',
      secondary: ['hamstrings'],
      equipment: 'dumbbell',
      level: 'advanced',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Stand on a box holding a light weight with straight legs.',
        'Tuck your chin and slowly roll down one vertebra at a time.',
        'Lower the weight as far as your flexibility allows.',
        'Roll back up slowly, stacking your spine from bottom to top.'
      ],
      tips: [
        'Use very light loads; this is a mobility drill, not a strength lift.'
      ]
    },
    {
      id: 'overhead-press',
      name: 'Barbell Overhead Press',
      muscle: 'shoulders',
      secondary: ['triceps', 'traps', 'abs'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand with the bar resting on your front shoulders and hands just outside shoulder width.',
        'Brace your core and squeeze your glutes.',
        'Press the bar straight up, moving your head back slightly to clear it.',
        'Lock out overhead with the bar over your mid-foot, then lower to your shoulders.'
      ],
      tips: [
        'Push your head through once the bar passes your forehead.',
        'Avoid leaning back excessively; keep your ribs down.'
      ]
    },
    {
      id: 'seated-dumbbell-shoulder-press',
      name: 'Seated Dumbbell Shoulder Press',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Sit on a bench with back support and hold dumbbells at shoulder height, palms forward.',
        'Press the dumbbells overhead until your arms are straight.',
        'Lower them back to ear level under control.',
        'Repeat without arching your back off the pad.'
      ],
      tips: [
        'Stop the descent when your elbows are just below shoulder level.'
      ]
    },
    {
      id: 'standing-dumbbell-press',
      name: 'Standing Dumbbell Press',
      muscle: 'shoulders',
      secondary: ['triceps', 'abs'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Stand with feet hip width apart and dumbbells at shoulder height.',
        'Brace your core and press both dumbbells overhead.',
        'Lock out with biceps near your ears.',
        'Lower back to your shoulders.'
      ],
      tips: [
        'Standing adds core work compared to the seated version.'
      ]
    },
    {
      id: 'arnold-press',
      name: 'Arnold Press',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Sit holding dumbbells in front of your shoulders with palms facing you.',
        'Press upward while rotating your palms to face forward.',
        'Finish with arms fully extended overhead.',
        'Reverse the rotation as you lower back to the start.'
      ],
      tips: [
        'Move smoothly; the rotation should be one continuous motion.'
      ]
    },
    {
      id: 'push-press',
      name: 'Push Press',
      muscle: 'shoulders',
      secondary: ['triceps', 'quads', 'glutes'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Stand with the bar in the front rack position on your shoulders.',
        'Dip by bending your knees a few inches while keeping your torso upright.',
        'Explosively drive up through your legs and press the bar overhead.',
        'Lock out your arms, then lower the bar back to your shoulders.'
      ],
      tips: [
        'The legs start the movement and the arms finish it.'
      ]
    },
    {
      id: 'machine-shoulder-press',
      name: 'Machine Shoulder Press',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Adjust the seat so the handles start at shoulder height.',
        'Grip the handles and press them overhead.',
        'Stop just short of locking your elbows hard.',
        'Lower slowly back to the start.'
      ],
      tips: [
        'Keep your head and back against the pad.'
      ]
    },
    {
      id: 'lateral-raise',
      name: 'Dumbbell Lateral Raise',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand holding dumbbells at your sides with a slight bend in your elbows.',
        'Raise the dumbbells out to the sides until your arms are parallel with the floor.',
        'Pause briefly at the top.',
        'Lower slowly back down.'
      ],
      tips: [
        'Lead with your elbows and imagine pushing the weights away from you.',
        'Lighter weights with strict form beat heavy swinging.'
      ]
    },
    {
      id: 'cable-lateral-raise',
      name: 'Cable Lateral Raise',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand side-on to a low pulley and grip the handle with your far hand.',
        'Raise your arm out to the side until it is level with your shoulder.',
        'Pause, then lower slowly.',
        'Complete all reps before switching sides.'
      ],
      tips: [
        'The cable keeps tension on the delt even at the bottom.'
      ]
    },
    {
      id: 'front-raise',
      name: 'Dumbbell Front Raise',
      muscle: 'shoulders',
      secondary: ['chest'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand holding dumbbells in front of your thighs.',
        'Raise one or both dumbbells straight in front of you to shoulder height.',
        'Pause briefly.',
        'Lower back down with control.'
      ],
      tips: [
        'Avoid leaning back to lift the weight.'
      ]
    },
    {
      id: 'plate-front-raise',
      name: 'Plate Front Raise',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'plate',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold a weight plate with both hands at the 3 and 9 o\'clock positions.',
        'With arms nearly straight, raise the plate to eye level.',
        'Pause at the top.',
        'Lower slowly back to your thighs.'
      ],
      tips: [
        'Keep your core tight to avoid swaying.'
      ]
    },
    {
      id: 'rear-delt-fly',
      name: 'Bent-Over Rear Delt Fly',
      muscle: 'shoulders',
      secondary: ['back', 'traps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hinge forward at the hips with a flat back, holding light dumbbells under your chest.',
        'With a slight elbow bend, raise the weights out to the sides.',
        'Squeeze your rear shoulders at the top.',
        'Lower slowly back down.'
      ],
      tips: [
        'Keep your neck neutral and avoid shrugging.'
      ]
    },
    {
      id: 'reverse-pec-deck',
      name: 'Reverse Pec Deck',
      muscle: 'shoulders',
      secondary: ['back', 'traps'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit facing the pec deck pad and grab the handles with arms extended.',
        'Pull the handles back and out in a wide arc.',
        'Pause when your arms are in line with your body.',
        'Return slowly to the start.'
      ],
      tips: [
        'Use a neutral or overhand grip, whichever feels best for your shoulders.'
      ]
    },
    {
      id: 'face-pull',
      name: 'Face Pull',
      muscle: 'shoulders',
      secondary: ['traps', 'back'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Set a rope attachment at upper chest height and grab it with palms facing in.',
        'Step back to create tension.',
        'Pull the rope toward your face, separating your hands and driving elbows high.',
        'Return slowly to the start.'
      ],
      tips: [
        'Finish with your knuckles pointing to the ceiling for good external rotation.'
      ]
    },
    {
      id: 'upright-row',
      name: 'Upright Row',
      muscle: 'shoulders',
      secondary: ['traps', 'biceps'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand holding a barbell with an overhand grip about shoulder width.',
        'Pull the bar up along your body, leading with your elbows.',
        'Stop when the bar reaches lower chest height.',
        'Lower back down slowly.'
      ],
      tips: [
        'A wider grip and stopping at chest height are easier on the shoulders.'
      ]
    },
    {
      id: 'pike-push-up',
      name: 'Pike Push-Up',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Start in a downward dog position with hips high and hands shoulder width apart.',
        'Bend your elbows to lower the top of your head toward the floor.',
        'Stop just before your head touches.',
        'Press back up to the start.'
      ],
      tips: [
        'Elevate your feet on a box to make it harder.'
      ]
    },
    {
      id: 'handstand-push-up',
      name: 'Handstand Push-Up',
      muscle: 'shoulders',
      secondary: ['triceps', 'traps'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 6,
      instructions: [
        'Kick up into a handstand against a wall with hands slightly wider than shoulders.',
        'Lower yourself until your head lightly touches the floor or a pad.',
        'Press back up to full arm extension.',
        'Keep your core tight to avoid arching.'
      ],
      tips: [
        'Practice pike push-ups and wall holds before attempting full reps.'
      ]
    },
    {
      id: 'band-overhead-press',
      name: 'Band Overhead Press',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Stand on the middle of a band and hold the handles at shoulder height.',
        'Press both hands overhead until your arms are straight.',
        'Lower back to shoulder level slowly.',
        'Keep your core braced throughout.'
      ],
      tips: [
        'A wider stance on the band increases resistance.'
      ]
    },
    {
      id: 'kettlebell-press',
      name: 'Kettlebell Overhead Press',
      muscle: 'shoulders',
      secondary: ['triceps', 'abs'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Clean a kettlebell to the rack position at your shoulder.',
        'Brace your core and squeeze the handle.',
        'Press the bell overhead until your arm is locked out.',
        'Lower it back to the rack under control.'
      ],
      tips: [
        'Keep your wrist straight and the bell resting on your forearm.'
      ]
    },
    {
      id: 'landmine-lateral-raise',
      name: 'Landmine Lateral Raise',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'landmine',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand side-on to a landmine with the bar end in your far hand.',
        'Start with the bar across your body near your hip.',
        'Raise your arm out and up in an arc until it is at shoulder height.',
        'Lower back across your body.'
      ],
      tips: [
        'The arc path gives a different strength curve than dumbbells.'
      ]
    },
    {
      id: 'barbell-shrug',
      name: 'Barbell Shrug',
      muscle: 'traps',
      secondary: ['forearms'],
      equipment: 'barbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand holding a barbell in front of your thighs with arms straight.',
        'Lift your shoulders straight up toward your ears.',
        'Hold the top position for a second.',
        'Lower your shoulders slowly.'
      ],
      tips: [
        'Do not roll your shoulders; straight up and down is enough.'
      ]
    },
    {
      id: 'dumbbell-shrug',
      name: 'Dumbbell Shrug',
      muscle: 'traps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand with a dumbbell in each hand at your sides.',
        'Shrug your shoulders up as high as possible.',
        'Pause and squeeze at the top.',
        'Lower back down under control.'
      ],
      tips: [
        'Dumbbells allow a more natural path than a barbell.'
      ]
    },
    {
      id: 'farmers-walk',
      name: 'Farmer\'s Walk',
      muscle: 'forearms',
      secondary: ['traps', 'abs', 'full body'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 6,
      instructions: [
        'Pick up heavy dumbbells or kettlebells, one in each hand.',
        'Stand tall with shoulders back and core braced.',
        'Walk forward with short, controlled steps for the set distance or time.',
        'Set the weights down carefully at the end.'
      ],
      tips: [
        'Do not let the weights pull your shoulders forward.'
      ]
    },
    {
      id: 'trap-bar-carry',
      name: 'Trap Bar Carry',
      muscle: 'traps',
      secondary: ['forearms', 'abs', 'quads'],
      equipment: 'trap bar',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Deadlift a loaded trap bar to a standing position.',
        'Brace your core and walk forward with steady steps.',
        'Keep the bar level and your chest tall.',
        'Stop and lower the bar with a controlled deadlift.'
      ],
      tips: [
        'Great for building grip and total-body toughness.'
      ]
    },
    {
      id: 'cable-shrug',
      name: 'Cable Shrug',
      muscle: 'traps',
      secondary: ['forearms'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand facing a low pulley holding a straight bar attachment.',
        'Keep your arms straight and shrug your shoulders up.',
        'Hold at the top for a moment.',
        'Lower slowly to a full stretch.'
      ],
      tips: [
        'Constant cable tension makes light weights feel heavy.'
      ]
    },
    {
      id: 'barbell-curl',
      name: 'Barbell Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'barbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand holding a barbell with an underhand grip at shoulder width.',
        'Keep your elbows pinned to your sides and curl the bar toward your shoulders.',
        'Squeeze your biceps at the top.',
        'Lower the bar slowly until your arms are straight.'
      ],
      tips: [
        'Avoid swinging your hips to lift the bar.'
      ]
    },
    {
      id: 'ez-bar-curl',
      name: 'EZ-Bar Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'ez bar',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold an EZ bar on the inner angled grips with palms facing up.',
        'Curl the bar up while keeping your elbows still.',
        'Pause at the top.',
        'Lower back to full extension.'
      ],
      tips: [
        'The angled grip is easier on the wrists than a straight bar.'
      ]
    },
    {
      id: 'dumbbell-curl',
      name: 'Dumbbell Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand with a dumbbell in each hand, palms facing forward.',
        'Curl the dumbbells up toward your shoulders.',
        'Squeeze at the top without letting your elbows drift forward.',
        'Lower slowly back down.'
      ],
      tips: [
        'Alternate arms if you want to focus on one side at a time.'
      ]
    },
    {
      id: 'hammer-curl',
      name: 'Hammer Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold dumbbells at your sides with palms facing your body.',
        'Curl the weights up while keeping your palms facing in.',
        'Pause near your shoulders.',
        'Lower slowly to the start.'
      ],
      tips: [
        'This grip builds the brachialis and forearms along with the biceps.'
      ]
    },
    {
      id: 'incline-dumbbell-curl',
      name: 'Incline Dumbbell Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit back on an incline bench set to about 45 degrees with arms hanging straight down.',
        'Curl the dumbbells up while keeping your upper arms still.',
        'Squeeze at the top.',
        'Lower slowly to a full stretch.'
      ],
      tips: [
        'The stretched starting position makes lighter weights very challenging.'
      ]
    },
    {
      id: 'concentration-curl',
      name: 'Concentration Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Sit on a bench and rest the back of your upper arm against your inner thigh.',
        'Hold a dumbbell with your arm extended toward the floor.',
        'Curl the weight up toward your shoulder.',
        'Lower it slowly back down.'
      ],
      tips: [
        'Keep your upper arm completely still against your leg.'
      ]
    },
    {
      id: 'preacher-curl',
      name: 'Preacher Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'ez bar',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit at a preacher bench with your upper arms resting on the pad.',
        'Hold an EZ bar with an underhand grip.',
        'Curl the bar up until your forearms are nearly vertical.',
        'Lower slowly until your arms are almost straight.'
      ],
      tips: [
        'Do not drop quickly into the bottom; it stresses the elbows.'
      ]
    },
    {
      id: 'cable-curl',
      name: 'Cable Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Attach a straight bar to a low pulley and grip it palms up.',
        'Stand tall with elbows at your sides.',
        'Curl the bar up toward your chest.',
        'Lower back to the start with control.'
      ],
      tips: [
        'The cable provides steady tension through the full range.'
      ]
    },
    {
      id: 'spider-curl',
      name: 'Spider Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie chest down on an incline bench with arms hanging straight toward the floor.',
        'Curl the dumbbells up without moving your upper arms.',
        'Squeeze hard at the top.',
        'Lower slowly back down.'
      ],
      tips: [
        'This variation removes momentum completely.'
      ]
    },
    {
      id: 'reverse-curl',
      name: 'Reverse Curl',
      muscle: 'forearms',
      secondary: ['biceps'],
      equipment: 'barbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold a barbell or EZ bar with an overhand grip at shoulder width.',
        'Curl the bar up while keeping your wrists straight.',
        'Pause near your shoulders.',
        'Lower slowly back down.'
      ],
      tips: [
        'Use lighter weight than for normal curls.'
      ]
    },
    {
      id: 'band-curl',
      name: 'Resistance Band Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Stand on the middle of a band holding the handles palms up.',
        'Curl the handles toward your shoulders.',
        'Squeeze at the top.',
        'Lower slowly while resisting the band.'
      ],
      tips: [
        'Shorten the band for more tension.'
      ]
    },
    {
      id: 'zottman-curl',
      name: 'Zottman Curl',
      muscle: 'biceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Curl a pair of dumbbells up with palms facing up.',
        'At the top, rotate your wrists so your palms face down.',
        'Lower the weights slowly with the overhand grip.',
        'Rotate back to palms up at the bottom.'
      ],
      tips: [
        'Trains both the biceps and forearm extensors in one move.'
      ]
    },
    {
      id: 'triceps-pushdown',
      name: 'Triceps Pushdown',
      muscle: 'triceps',
      secondary: ['forearms'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Attach a straight bar or rope to a high pulley and grip it.',
        'Pin your elbows to your sides with forearms roughly parallel to the floor.',
        'Push the attachment down until your arms are straight.',
        'Let it rise slowly back to the start.'
      ],
      tips: [
        'Keep your elbows still; only the forearms should move.'
      ]
    },
    {
      id: 'rope-pushdown',
      name: 'Rope Triceps Pushdown',
      muscle: 'triceps',
      secondary: ['forearms'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Attach a rope to a high pulley and hold the ends with palms facing in.',
        'Keep your elbows at your sides.',
        'Push down and spread the rope ends apart at the bottom.',
        'Return slowly to the start.'
      ],
      tips: [
        'Spreading the rope at the bottom gives a stronger contraction.'
      ]
    },
    {
      id: 'overhead-triceps-extension',
      name: 'Overhead Dumbbell Triceps Extension',
      muscle: 'triceps',
      secondary: ['shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold one dumbbell with both hands overhead, arms straight.',
        'Lower the weight behind your head by bending your elbows.',
        'Stop when you feel a stretch in your triceps.',
        'Extend your arms to lift the weight back overhead.'
      ],
      tips: [
        'Keep your elbows pointing forward rather than flaring out.'
      ]
    },
    {
      id: 'cable-overhead-extension',
      name: 'Cable Overhead Triceps Extension',
      muscle: 'triceps',
      secondary: ['shoulders'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Attach a rope to a low or mid pulley and face away from the machine.',
        'Hold the rope behind your head with elbows bent and pointing forward.',
        'Extend your arms forward and up until straight.',
        'Return slowly to the stretched position.'
      ],
      tips: [
        'A split stance helps you stay stable.'
      ]
    },
    {
      id: 'skull-crusher',
      name: 'Skull Crusher',
      muscle: 'triceps',
      secondary: ['forearms'],
      equipment: 'ez bar',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on a flat bench holding an EZ bar over your chest with arms straight.',
        'Bend your elbows to lower the bar toward your forehead.',
        'Stop just above your head.',
        'Extend your arms to press the bar back up.'
      ],
      tips: [
        'Let the bar travel slightly behind your head for a bigger stretch.'
      ]
    },
    {
      id: 'dumbbell-skull-crusher',
      name: 'Dumbbell Skull Crusher',
      muscle: 'triceps',
      secondary: ['forearms'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on a bench holding two dumbbells over your chest with palms facing each other.',
        'Bend your elbows to lower the dumbbells beside your head.',
        'Pause briefly.',
        'Extend your arms back to the start.'
      ],
      tips: [
        'Keep your upper arms vertical throughout.'
      ]
    },
    {
      id: 'bench-dip',
      name: 'Bench Dip',
      muscle: 'triceps',
      secondary: ['chest', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit on the edge of a bench with hands next to your hips.',
        'Slide your hips off the bench with legs extended or bent.',
        'Bend your elbows to lower your body until your upper arms are parallel with the floor.',
        'Press back up to straight arms.'
      ],
      tips: [
        'Bend your knees to make the movement easier.'
      ]
    },
    {
      id: 'triceps-dip',
      name: 'Triceps Dip',
      muscle: 'triceps',
      secondary: ['chest', 'shoulders'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Support yourself on parallel bars with arms straight and body upright.',
        'Lower yourself by bending your elbows while keeping your torso vertical.',
        'Descend until your elbows reach about 90 degrees.',
        'Press back up to full lockout.'
      ],
      tips: [
        'An upright torso keeps the focus on the triceps.'
      ]
    },
    {
      id: 'triceps-kickback',
      name: 'Dumbbell Triceps Kickback',
      muscle: 'triceps',
      secondary: ['shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Hinge forward holding a dumbbell with your upper arm parallel to your torso.',
        'Extend your elbow until your arm is straight behind you.',
        'Squeeze your triceps at full extension.',
        'Return slowly to a 90-degree elbow bend.'
      ],
      tips: [
        'Keep your upper arm locked in place.'
      ]
    },
    {
      id: 'jm-press',
      name: 'JM Press',
      muscle: 'triceps',
      secondary: ['chest'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie on a bench holding a barbell with a close grip over your chest.',
        'Lower the bar toward your chin by bending your elbows and letting them drift forward.',
        'Stop a few inches above your throat.',
        'Press back up to lockout.'
      ],
      tips: [
        'A hybrid of a close-grip press and a skull crusher; use moderate loads.'
      ]
    },
    {
      id: 'band-triceps-extension',
      name: 'Band Triceps Pushdown',
      muscle: 'triceps',
      secondary: ['forearms'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Anchor a band high on a door or bar and grip it with both hands.',
        'Keep your elbows at your sides.',
        'Push down until your arms are straight.',
        'Return slowly against the band\'s pull.'
      ],
      tips: [
        'Ideal for home workouts and warm-ups.'
      ]
    },
    {
      id: 'wrist-curl',
      name: 'Wrist Curl',
      muscle: 'forearms',
      secondary: [],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Sit with your forearms resting on your thighs, palms up, holding dumbbells.',
        'Let your wrists extend so the weights roll toward your fingers.',
        'Curl your wrists up as high as possible.',
        'Lower slowly back down.'
      ],
      tips: [
        'Small range, light weight, high reps works best.'
      ]
    },
    {
      id: 'reverse-wrist-curl',
      name: 'Reverse Wrist Curl',
      muscle: 'forearms',
      secondary: [],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Sit with forearms on your thighs, palms down, holding light dumbbells.',
        'Lower the weights by letting your wrists bend down.',
        'Raise the backs of your hands toward the ceiling.',
        'Lower slowly and repeat.'
      ],
      tips: [
        'Strengthens the extensors, which helps balance the forearm.'
      ]
    },
    {
      id: 'dead-hang',
      name: 'Dead Hang',
      muscle: 'forearms',
      secondary: ['back', 'shoulders'],
      equipment: 'pull-up bar',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Grab a pull-up bar with an overhand grip.',
        'Lift your feet and hang with arms fully straight.',
        'Keep your shoulders slightly engaged and breathe steadily.',
        'Hold for the target time, then step down.'
      ],
      tips: [
        'Builds grip endurance and decompresses the spine.'
      ]
    },
    {
      id: 'plate-pinch',
      name: 'Plate Pinch Hold',
      muscle: 'forearms',
      secondary: [],
      equipment: 'plate',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Pinch two smooth weight plates together with your fingers and thumb.',
        'Lift them off the floor and stand tall.',
        'Hold for the target time.',
        'Set them down and switch hands.'
      ],
      tips: [
        'Trains the pinch grip, which most exercises neglect.'
      ]
    },
    {
      id: 'wrist-roller',
      name: 'Wrist Roller',
      muscle: 'forearms',
      secondary: ['shoulders'],
      equipment: 'none',
      level: 'intermediate',
      type: 'strength',
      met: 3,
      instructions: [
        'Hold a wrist roller with arms extended in front at shoulder height.',
        'Roll the handle with alternating wrist turns to wind the weight up.',
        'Once it reaches the top, slowly unwind it back down.',
        'Keep your arms straight throughout.'
      ],
      tips: [
        'Expect a serious forearm burn.'
      ]
    },
    {
      id: 'behind-back-wrist-curl',
      name: 'Behind-the-Back Barbell Wrist Curl',
      muscle: 'forearms',
      secondary: [],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Stand holding a barbell behind your thighs with palms facing back.',
        'Let the bar roll down toward your fingertips.',
        'Curl the bar back up by flexing your wrists.',
        'Lower slowly and repeat.'
      ],
      tips: [
        'Allows heavier loads than seated wrist curls.'
      ]
    },
    {
      id: 'barbell-back-squat',
      name: 'Barbell Back Squat',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings', 'lower back'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Set the bar on your upper back and step out of the rack with feet shoulder width apart.',
        'Brace your core and take a deep breath.',
        'Sit down and back, pushing your knees out in line with your toes.',
        'Descend until your hips are at or below knee level.',
        'Drive up through your whole foot to stand tall.'
      ],
      tips: [
        'Keep your chest up and your heels on the floor.',
        'Set safety pins at a height just below your lowest squat depth.'
      ]
    },
    {
      id: 'front-squat',
      name: 'Barbell Front Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs', 'lower back'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 6,
      instructions: [
        'Rest the bar on your front shoulders with elbows high and fingertips under the bar.',
        'Stand with feet shoulder width apart.',
        'Squat down while keeping your torso as upright as possible.',
        'Drive back up, leading with your elbows.'
      ],
      tips: [
        'If wrist mobility is limited, use a cross-arm grip or lifting straps.'
      ]
    },
    {
      id: 'box-squat',
      name: 'Box Squat',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5.5,
      instructions: [
        'Place a box behind you at a height that puts your thighs near parallel.',
        'Unrack the bar and stand in front of the box with a slightly wide stance.',
        'Sit back onto the box under control, pausing briefly without relaxing.',
        'Drive up off the box to stand.'
      ],
      tips: [
        'Great for teaching depth and hip drive.'
      ]
    },
    {
      id: 'goblet-squat',
      name: 'Goblet Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold a dumbbell or kettlebell vertically against your chest.',
        'Stand with feet slightly wider than shoulders and toes turned out.',
        'Squat down between your knees, keeping your chest tall.',
        'Push through your feet to stand back up.'
      ],
      tips: [
        'Use your elbows to gently push your knees out at the bottom.'
      ]
    },
    {
      id: 'bodyweight-squat',
      name: 'Bodyweight Squat',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand with feet shoulder width apart and arms extended in front.',
        'Push your hips back and bend your knees to lower down.',
        'Go as low as you can while keeping your heels down and back flat.',
        'Stand back up by driving through your heels.'
      ],
      tips: [
        'Perfect for warm-ups and learning squat mechanics.'
      ]
    },
    {
      id: 'smith-machine-squat',
      name: 'Smith Machine Squat',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Set the bar on your upper back and place your feet slightly in front of the bar.',
        'Unhook the bar and brace.',
        'Lower down until your thighs are parallel to the floor.',
        'Push back up to standing.'
      ],
      tips: [
        'Foot placement changes the emphasis between quads and glutes.'
      ]
    },
    {
      id: 'hack-squat',
      name: 'Hack Squat',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'machine',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand on the hack squat platform with your back against the pad and shoulders under the pads.',
        'Release the safety handles.',
        'Lower down until your knees reach at least 90 degrees.',
        'Press through your feet to return to the top.'
      ],
      tips: [
        'A lower foot position on the platform hits the quads harder.'
      ]
    },
    {
      id: 'leg-press',
      name: 'Leg Press',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Sit in the leg press with your back flat and feet shoulder width on the platform.',
        'Release the safeties and lower the platform toward you.',
        'Stop when your knees are at about 90 degrees or your lower back starts to lift.',
        'Press the platform away without locking your knees.'
      ],
      tips: [
        'Never let your lower back round off the seat.'
      ]
    },
    {
      id: 'leg-extension',
      name: 'Leg Extension',
      muscle: 'quads',
      secondary: [],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit in the machine with the pad resting on your lower shins.',
        'Grip the handles and keep your back against the seat.',
        'Extend your legs until they are straight.',
        'Lower slowly back down.'
      ],
      tips: [
        'Pause at the top for a strong quad contraction.'
      ]
    },
    {
      id: 'walking-lunge',
      name: 'Walking Lunge',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold dumbbells at your sides and stand tall.',
        'Step forward and lower until both knees are bent about 90 degrees.',
        'Push through the front foot and bring the back foot forward into the next step.',
        'Continue alternating legs for the set distance.'
      ],
      tips: [
        'Keep your front knee tracking over your toes.'
      ]
    },
    {
      id: 'reverse-lunge',
      name: 'Reverse Lunge',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand with feet hip width apart.',
        'Step one foot back and lower until your back knee almost touches the floor.',
        'Push through your front heel to return to standing.',
        'Alternate legs each rep.'
      ],
      tips: [
        'Stepping back is easier on the knees than stepping forward.'
      ]
    },
    {
      id: 'forward-lunge',
      name: 'Forward Lunge',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand tall with hands on your hips.',
        'Take a large step forward and lower your back knee toward the floor.',
        'Push off the front foot to step back to the start.',
        'Alternate legs.'
      ],
      tips: [
        'Keep your torso upright throughout.'
      ]
    },
    {
      id: 'lateral-lunge',
      name: 'Lateral Lunge',
      muscle: 'adductors',
      secondary: ['quads', 'glutes'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand with feet together.',
        'Take a big step to the side and sit back into that hip, keeping the other leg straight.',
        'Push off the bent leg to return to standing.',
        'Alternate sides or complete all reps on one side.'
      ],
      tips: [
        'Keep both feet pointing forward.'
      ]
    },
    {
      id: 'bulgarian-split-squat',
      name: 'Bulgarian Split Squat',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand a stride\'s length in front of a bench and rest the top of your back foot on it.',
        'Hold dumbbells at your sides.',
        'Lower your back knee toward the floor while your front knee bends.',
        'Drive through the front foot to stand back up.'
      ],
      tips: [
        'Leaning forward slightly targets the glutes more.'
      ]
    },
    {
      id: 'split-squat',
      name: 'Split Squat',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand in a long staggered stance with feet hip width apart.',
        'Lower straight down until your back knee nearly touches the floor.',
        'Press through the front foot to rise.',
        'Complete all reps before switching legs.'
      ],
      tips: [
        'Think of moving up and down like an elevator.'
      ]
    },
    {
      id: 'step-up',
      name: 'Dumbbell Step-Up',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand facing a box or bench holding dumbbells at your sides.',
        'Place one foot fully on the box.',
        'Drive through that foot to step up until your leg is straight.',
        'Step down with control and repeat.'
      ],
      tips: [
        'Avoid pushing off the back foot; let the top leg do the work.'
      ]
    },
    {
      id: 'pistol-squat',
      name: 'Pistol Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand on one leg with the other leg extended slightly in front.',
        'Reach your arms forward for balance.',
        'Squat down on the standing leg as low as possible while the other leg stays off the floor.',
        'Drive back up to standing.'
      ],
      tips: [
        'Practice to a box first to build strength and balance.'
      ]
    },
    {
      id: 'sissy-squat',
      name: 'Sissy Squat',
      muscle: 'quads',
      secondary: ['abs'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Hold onto a support and rise onto the balls of your feet.',
        'Lean back as you bend your knees forward, keeping hips extended.',
        'Lower until your knees are well forward and you feel a deep quad stretch.',
        'Return to the start by straightening your knees.'
      ],
      tips: [
        'Start with a partial range until your knees adapt.'
      ]
    },
    {
      id: 'wall-sit',
      name: 'Wall Sit',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lean your back flat against a wall.',
        'Slide down until your knees are bent at 90 degrees.',
        'Hold this position with your weight in your heels.',
        'Stand up after the target time.'
      ],
      tips: [
        'Breathe steadily; do not hold your breath.'
      ]
    },
    {
      id: 'kettlebell-goblet-squat',
      name: 'Kettlebell Goblet Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs'],
      equipment: 'kettlebell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold a kettlebell by the horns at chest height.',
        'Stand with feet slightly wider than shoulders.',
        'Squat down while keeping the bell close to your chest.',
        'Stand up by driving through your feet.'
      ],
      tips: [
        'Pause at the bottom for extra mobility work.'
      ]
    },
    {
      id: 'zercher-squat',
      name: 'Zercher Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs', 'back'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 6,
      instructions: [
        'Hold the barbell in the crook of your elbows close to your body.',
        'Stand with feet shoulder width apart.',
        'Squat down while keeping your chest up.',
        'Drive back up to standing.'
      ],
      tips: [
        'Use a bar pad or towel for elbow comfort.'
      ]
    },
    {
      id: 'cossack-squat',
      name: 'Cossack Squat',
      muscle: 'adductors',
      secondary: ['quads', 'glutes'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand in a very wide stance with toes pointing slightly out.',
        'Shift your weight to one side and squat down on that leg.',
        'Keep the other leg straight with toes pointing up.',
        'Push back to center and switch sides.'
      ],
      tips: [
        'Excellent for hip mobility and adductor strength.'
      ]
    },
    {
      id: 'leg-curl',
      name: 'Lying Leg Curl',
      muscle: 'hamstrings',
      secondary: ['calves'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie face down on the machine with the pad above your heels.',
        'Grip the handles and keep your hips down.',
        'Curl your heels toward your glutes.',
        'Lower slowly to the start.'
      ],
      tips: [
        'Do not let your hips lift off the pad.'
      ]
    },
    {
      id: 'seated-leg-curl',
      name: 'Seated Leg Curl',
      muscle: 'hamstrings',
      secondary: ['calves'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit in the machine with the pad behind your lower calves and the thigh pad locked in place.',
        'Curl your legs down and back as far as possible.',
        'Pause briefly.',
        'Return slowly to the start.'
      ],
      tips: [
        'The seated version trains the hamstrings in a lengthened position.'
      ]
    },
    {
      id: 'nordic-hamstring-curl',
      name: 'Nordic Hamstring Curl',
      muscle: 'hamstrings',
      secondary: ['glutes'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Kneel on a pad with your ankles secured under something sturdy.',
        'Keep your body straight from knees to head.',
        'Lower your torso toward the floor as slowly as possible.',
        'Catch yourself with your hands and push back up to the start.'
      ],
      tips: [
        'Even a slow lowering phase alone is extremely effective.'
      ]
    },
    {
      id: 'stability-ball-leg-curl',
      name: 'Stability Ball Leg Curl',
      muscle: 'hamstrings',
      secondary: ['glutes', 'abs'],
      equipment: 'stability ball',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie on your back with heels on a stability ball and arms on the floor.',
        'Lift your hips into a bridge.',
        'Curl the ball toward you by bending your knees.',
        'Extend your legs back out while keeping hips high.'
      ],
      tips: [
        'Keep your hips up for the entire set.'
      ]
    },
    {
      id: 'dumbbell-romanian-deadlift',
      name: 'Dumbbell Romanian Deadlift',
      muscle: 'hamstrings',
      secondary: ['glutes', 'lower back'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand holding dumbbells in front of your thighs.',
        'Push your hips back with soft knees and lower the weights along your legs.',
        'Stop when you feel a stretch in your hamstrings.',
        'Squeeze your glutes to return to standing.'
      ],
      tips: [
        'Keep the dumbbells close to your legs.'
      ]
    },
    {
      id: 'single-leg-romanian-deadlift',
      name: 'Single-Leg Romanian Deadlift',
      muscle: 'hamstrings',
      secondary: ['glutes', 'abs'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Stand on one leg holding a dumbbell in the opposite hand.',
        'Hinge forward as your free leg extends behind you.',
        'Lower until your torso is nearly parallel to the floor.',
        'Return to standing by driving your hips forward.'
      ],
      tips: [
        'Keep your hips square to the floor.'
      ]
    },
    {
      id: 'stiff-leg-deadlift',
      name: 'Stiff-Leg Deadlift',
      muscle: 'hamstrings',
      secondary: ['lower back', 'glutes'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand holding a barbell with legs nearly straight.',
        'Hinge at the hips, lowering the bar toward the floor.',
        'Go as low as your hamstring flexibility allows with a flat back.',
        'Return to standing.'
      ],
      tips: [
        'Similar to a Romanian deadlift but with straighter knees and more range.'
      ]
    },
    {
      id: 'kettlebell-swing',
      name: 'Kettlebell Swing',
      muscle: 'glutes',
      secondary: ['hamstrings', 'lower back', 'shoulders'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 9.8,
      instructions: [
        'Stand with feet shoulder width apart and a kettlebell on the floor in front.',
        'Hinge and hike the bell back between your legs.',
        'Snap your hips forward to swing the bell to chest height.',
        'Let it fall back between your legs and repeat.'
      ],
      tips: [
        'The power comes from the hips, not the arms.',
        'Keep your spine neutral throughout.'
      ]
    },
    {
      id: 'cable-pull-through',
      name: 'Cable Pull-Through',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Face away from a low pulley holding a rope between your legs.',
        'Step forward and hinge at the hips, letting the rope pull back.',
        'Drive your hips forward to stand tall.',
        'Squeeze your glutes at the top.'
      ],
      tips: [
        'A gentle way to learn the hip hinge.'
      ]
    },
    {
      id: 'hip-thrust',
      name: 'Barbell Hip Thrust',
      muscle: 'glutes',
      secondary: ['hamstrings', 'quads'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Sit with your upper back against a bench and a padded barbell across your hips.',
        'Plant your feet hip width apart with knees bent.',
        'Drive your hips up until your body forms a straight line from shoulders to knees.',
        'Lower your hips back down under control.'
      ],
      tips: [
        'Tuck your chin and keep your ribs down at the top.'
      ]
    },
    {
      id: 'glute-bridge',
      name: 'Glute Bridge',
      muscle: 'glutes',
      secondary: ['hamstrings', 'lower back'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your back with knees bent and feet flat on the floor.',
        'Press through your heels to lift your hips.',
        'Squeeze your glutes at the top.',
        'Lower back down slowly.'
      ],
      tips: [
        'Hold the top for two seconds to boost glute activation.'
      ]
    },
    {
      id: 'single-leg-glute-bridge',
      name: 'Single-Leg Glute Bridge',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your back with one foot flat and the other leg extended.',
        'Drive through the planted heel to raise your hips.',
        'Keep your pelvis level at the top.',
        'Lower down and repeat before switching sides.'
      ],
      tips: [
        'Do not let the hips tilt or rotate.'
      ]
    },
    {
      id: 'dumbbell-hip-thrust',
      name: 'Dumbbell Hip Thrust',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Sit against a bench with a dumbbell resting on your hips.',
        'Plant your feet and brace.',
        'Thrust your hips up to full extension.',
        'Lower under control.'
      ],
      tips: [
        'A good starting point before moving to the barbell.'
      ]
    },
    {
      id: 'glute-kickback',
      name: 'Cable Glute Kickback',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Attach an ankle strap to a low pulley and face the machine.',
        'Hold the frame for support and hinge slightly forward.',
        'Kick the strapped leg straight back.',
        'Return slowly and repeat.'
      ],
      tips: [
        'Avoid arching your lower back as you kick.'
      ]
    },
    {
      id: 'donkey-kick',
      name: 'Donkey Kick',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Start on all fours.',
        'Keeping your knee bent, lift one leg until your thigh is parallel to the floor.',
        'Squeeze your glute at the top.',
        'Lower and repeat.'
      ],
      tips: [
        'Add a band around your thighs for more resistance.'
      ]
    },
    {
      id: 'fire-hydrant',
      name: 'Fire Hydrant',
      muscle: 'abductors',
      secondary: ['glutes'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Start on all fours with hands under shoulders and knees under hips.',
        'Lift one knee out to the side while keeping it bent.',
        'Raise it as high as you can without tilting your hips.',
        'Lower back down.'
      ],
      tips: [
        'Move slowly to feel the outer glutes working.'
      ]
    },
    {
      id: 'banded-lateral-walk',
      name: 'Banded Lateral Walk',
      muscle: 'abductors',
      secondary: ['glutes'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Place a mini band around your thighs or ankles.',
        'Get into a quarter squat with feet hip width apart.',
        'Step sideways while keeping tension on the band.',
        'Take the set number of steps, then return the other way.'
      ],
      tips: [
        'Keep your toes pointing forward.'
      ]
    },
    {
      id: 'clamshell',
      name: 'Clamshell',
      muscle: 'abductors',
      secondary: ['glutes'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Lie on your side with knees bent and a mini band around your thighs.',
        'Keep your feet together and lift your top knee.',
        'Pause, then lower slowly.',
        'Complete reps and switch sides.'
      ],
      tips: [
        'Do not roll your hips backward.'
      ]
    },
    {
      id: 'hip-abduction-machine',
      name: 'Hip Abduction Machine',
      muscle: 'abductors',
      secondary: ['glutes'],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Sit in the machine with pads against the outside of your knees.',
        'Push your legs apart as far as possible.',
        'Hold for a moment.',
        'Return slowly.'
      ],
      tips: [
        'Leaning forward slightly emphasizes the glutes.'
      ]
    },
    {
      id: 'hip-adduction-machine',
      name: 'Hip Adduction Machine',
      muscle: 'adductors',
      secondary: [],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Sit with pads against the inside of your knees.',
        'Squeeze your legs together.',
        'Pause at full contraction.',
        'Let your legs open slowly.'
      ],
      tips: [
        'Do not let the weight stack pull your legs open quickly.'
      ]
    },
    {
      id: 'frog-pump',
      name: 'Frog Pump',
      muscle: 'glutes',
      secondary: ['adductors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with the soles of your feet together and knees falling out.',
        'Press your feet together and lift your hips.',
        'Squeeze your glutes hard at the top.',
        'Lower down and repeat.'
      ],
      tips: [
        'A good glute burner for high reps.'
      ]
    },
    {
      id: 'curtsy-lunge',
      name: 'Curtsy Lunge',
      muscle: 'glutes',
      secondary: ['quads', 'abductors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand with feet hip width apart.',
        'Step one leg diagonally behind the other.',
        'Lower into a lunge until your front thigh is near parallel.',
        'Return to start and alternate sides.'
      ],
      tips: [
        'Keep your hips facing forward.'
      ]
    },
    {
      id: 'sumo-squat',
      name: 'Dumbbell Sumo Squat',
      muscle: 'glutes',
      secondary: ['adductors', 'quads'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand with a very wide stance and toes turned out, holding a dumbbell between your legs.',
        'Squat down while keeping your chest up.',
        'Lower until your thighs are parallel to the floor.',
        'Press back up through your heels.'
      ],
      tips: [
        'Push your knees out over your toes.'
      ]
    },
    {
      id: 'standing-calf-raise',
      name: 'Standing Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Stand on the platform with shoulders under the pads and heels hanging off.',
        'Lower your heels to feel a stretch in your calves.',
        'Rise up onto your toes as high as possible.',
        'Pause and lower slowly.'
      ],
      tips: [
        'A full stretch at the bottom matters more than heavy weight.'
      ]
    },
    {
      id: 'seated-calf-raise',
      name: 'Seated Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 2.8,
      instructions: [
        'Sit at the machine with knees under the pad and balls of your feet on the platform.',
        'Lower your heels as far as possible.',
        'Push up onto your toes.',
        'Hold briefly and lower.'
      ],
      tips: [
        'The bent knee shifts focus to the soleus muscle.'
      ]
    },
    {
      id: 'bodyweight-calf-raise',
      name: 'Bodyweight Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 2.8,
      instructions: [
        'Stand on the edge of a step with heels hanging off.',
        'Hold a wall for balance.',
        'Lower your heels, then rise onto your toes.',
        'Squeeze at the top and repeat.'
      ],
      tips: [
        'Do single-leg reps once two legs is too easy.'
      ]
    },
    {
      id: 'dumbbell-calf-raise',
      name: 'Single-Leg Dumbbell Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 3,
      instructions: [
        'Hold a dumbbell in one hand and stand on that leg on a step.',
        'Hold a support with the other hand.',
        'Lower your heel fully, then rise onto your toes.',
        'Complete reps and switch legs.'
      ],
      tips: [
        'Control the descent to avoid bouncing.'
      ]
    },
    {
      id: 'leg-press-calf-raise',
      name: 'Leg Press Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'machine',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Sit in the leg press with the balls of your feet on the bottom edge of the platform.',
        'Extend your legs without locking your knees.',
        'Push the platform with your toes, then let your heels come back.',
        'Repeat for the target reps.'
      ],
      tips: [
        'Keep the safety handles engaged in case your feet slip.'
      ]
    },
    {
      id: 'smith-machine-calf-raise',
      name: 'Smith Machine Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Place a step under the Smith bar and position the bar on your upper back.',
        'Stand with the balls of your feet on the step.',
        'Lower your heels, then press up onto your toes.',
        'Pause at the top.'
      ],
      tips: [
        'The fixed path makes balancing easy.'
      ]
    },
    {
      id: 'tibialis-raise',
      name: 'Tibialis Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Stand with your back against a wall and feet a step away from it.',
        'Lift your toes toward your shins as high as possible.',
        'Lower them slowly without touching the floor completely.',
        'Repeat for high reps.'
      ],
      tips: [
        'Strengthening the front of the shin can help prevent shin splints.'
      ]
    },
    {
      id: 'donkey-calf-raise',
      name: 'Donkey Calf Raise',
      muscle: 'calves',
      secondary: [],
      equipment: 'machine',
      level: 'intermediate',
      type: 'strength',
      met: 3,
      instructions: [
        'Position yourself in a donkey calf machine with hips under the pad.',
        'Place the balls of your feet on the platform.',
        'Lower your heels fully, then rise up onto your toes.',
        'Hold the top briefly.'
      ],
      tips: [
        'The hinged position provides a strong calf stretch.'
      ]
    },
    {
      id: 'plank',
      name: 'Plank',
      muscle: 'abs',
      secondary: ['shoulders', 'lower back'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Rest on your forearms and toes with elbows under your shoulders.',
        'Form a straight line from head to heels.',
        'Brace your abs and squeeze your glutes.',
        'Hold for the target time while breathing steadily.'
      ],
      tips: [
        'Stop the set when your hips start to sag.'
      ]
    },
    {
      id: 'side-plank',
      name: 'Side Plank',
      muscle: 'obliques',
      secondary: ['abs', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your side and prop yourself up on one forearm with elbow under shoulder.',
        'Stack your feet and lift your hips off the floor.',
        'Keep your body in a straight line.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Bend the bottom knee to make it easier.'
      ]
    },
    {
      id: 'crunch',
      name: 'Crunch',
      muscle: 'abs',
      secondary: [],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with knees bent and feet flat.',
        'Place your hands lightly beside your head.',
        'Curl your shoulders off the floor by contracting your abs.',
        'Lower back down slowly.'
      ],
      tips: [
        'Do not pull on your neck with your hands.'
      ]
    },
    {
      id: 'bicycle-crunch',
      name: 'Bicycle Crunch',
      muscle: 'obliques',
      secondary: ['abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your back with hands behind your head and legs lifted.',
        'Bring one knee toward your chest while rotating the opposite elbow toward it.',
        'Extend that leg as you switch to the other side.',
        'Continue alternating in a pedaling motion.'
      ],
      tips: [
        'Slow, controlled rotations beat fast flailing.'
      ]
    },
    {
      id: 'reverse-crunch',
      name: 'Reverse Crunch',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with arms by your sides and knees bent at 90 degrees in the air.',
        'Curl your hips off the floor, bringing your knees toward your chest.',
        'Pause briefly.',
        'Lower your hips back down slowly.'
      ],
      tips: [
        'Use your abs, not momentum, to lift the hips.'
      ]
    },
    {
      id: 'hanging-leg-raise',
      name: 'Hanging Leg Raise',
      muscle: 'abs',
      secondary: ['hip flexors', 'forearms'],
      equipment: 'pull-up bar',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Hang from a pull-up bar with arms straight.',
        'Keeping your legs straight, raise them until they are parallel to the floor or higher.',
        'Pause at the top.',
        'Lower slowly without swinging.'
      ],
      tips: [
        'Bend your knees to make it easier.'
      ]
    },
    {
      id: 'hanging-knee-raise',
      name: 'Hanging Knee Raise',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'pull-up bar',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hang from a bar with an overhand grip.',
        'Draw your knees up toward your chest.',
        'Curl your pelvis slightly at the top.',
        'Lower slowly to a full hang.'
      ],
      tips: [
        'Avoid swinging between reps.'
      ]
    },
    {
      id: 'lying-leg-raise',
      name: 'Lying Leg Raise',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with legs straight and hands under your hips.',
        'Raise your legs until they are vertical.',
        'Lower them slowly until they hover just above the floor.',
        'Repeat without letting your lower back arch.'
      ],
      tips: [
        'Keep your lower back pressed into the floor.'
      ]
    },
    {
      id: 'mountain-climber',
      name: 'Mountain Climber',
      muscle: 'abs',
      secondary: ['shoulders', 'quads', 'cardio'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Start in a high plank with hands under your shoulders.',
        'Drive one knee toward your chest.',
        'Quickly switch legs, driving the other knee forward.',
        'Continue alternating at a fast pace.'
      ],
      tips: [
        'Keep your hips low and level.'
      ]
    },
    {
      id: 'dead-bug',
      name: 'Dead Bug',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 2.5,
      instructions: [
        'Lie on your back with arms pointing at the ceiling and knees bent at 90 degrees.',
        'Slowly extend one arm overhead and the opposite leg toward the floor.',
        'Return to the start and switch sides.',
        'Keep your lower back pressed into the floor.'
      ],
      tips: [
        'Exhale as you extend for a stronger brace.'
      ]
    },
    {
      id: 'hollow-body-hold',
      name: 'Hollow Body Hold',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with arms extended overhead and legs straight.',
        'Lift your shoulders and legs off the floor, pressing your lower back down.',
        'Hold the banana-shaped position.',
        'Breathe steadily for the target time.'
      ],
      tips: [
        'Bend your knees or bring arms to your sides to make it easier.'
      ]
    },
    {
      id: 'v-up',
      name: 'V-Up',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie flat with arms extended overhead.',
        'Simultaneously lift your legs and torso, reaching your hands toward your toes.',
        'Balance briefly at the top in a V shape.',
        'Lower back down with control.'
      ],
      tips: [
        'Keep your legs straight if possible.'
      ]
    },
    {
      id: 'sit-up',
      name: 'Sit-Up',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your back with knees bent and feet anchored.',
        'Cross your arms over your chest.',
        'Curl your torso all the way up to your knees.',
        'Lower back down slowly.'
      ],
      tips: [
        'Exhale on the way up.'
      ]
    },
    {
      id: 'ab-wheel-rollout',
      name: 'Ab Wheel Rollout',
      muscle: 'abs',
      secondary: ['shoulders', 'lower back'],
      equipment: 'ab wheel',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Kneel on a mat holding an ab wheel under your shoulders.',
        'Roll the wheel forward, extending your body as far as you can with a neutral spine.',
        'Pause at the furthest point.',
        'Pull the wheel back using your abs.'
      ],
      tips: [
        'Only go as far as you can without your lower back sagging.'
      ]
    },
    {
      id: 'cable-crunch',
      name: 'Cable Crunch',
      muscle: 'abs',
      secondary: [],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Kneel facing a high pulley with a rope held beside your head.',
        'Crunch down by flexing your spine, bringing your elbows toward your knees.',
        'Squeeze your abs at the bottom.',
        'Return slowly to the start.'
      ],
      tips: [
        'Keep your hips still; the movement comes from the spine.'
      ]
    },
    {
      id: 'russian-twist',
      name: 'Russian Twist',
      muscle: 'obliques',
      secondary: ['abs'],
      equipment: 'medicine ball',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Sit with knees bent and lean back slightly holding a medicine ball.',
        'Lift your feet off the floor for more challenge.',
        'Rotate your torso to one side, touching the ball near your hip.',
        'Rotate to the other side and repeat.'
      ],
      tips: [
        'Rotate from the ribs, not just the arms.'
      ]
    },
    {
      id: 'woodchopper',
      name: 'Cable Woodchopper',
      muscle: 'obliques',
      secondary: ['abs', 'shoulders'],
      equipment: 'cable',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Set a pulley high and stand side-on holding the handle with both hands.',
        'Pull the handle diagonally down across your body toward the opposite hip.',
        'Pivot your back foot as you rotate.',
        'Return slowly to the start.'
      ],
      tips: [
        'Keep your arms fairly straight and rotate through your torso.'
      ]
    },
    {
      id: 'pallof-press',
      name: 'Pallof Press',
      muscle: 'obliques',
      secondary: ['abs'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Stand side-on to a cable set at chest height, holding the handle at your chest.',
        'Step away to create tension.',
        'Press the handle straight out in front of you, resisting rotation.',
        'Hold, then bring it back to your chest.'
      ],
      tips: [
        'The goal is to not move; it is an anti-rotation exercise.'
      ]
    },
    {
      id: 'side-plank-hip-dip',
      name: 'Side Plank Hip Dip',
      muscle: 'obliques',
      secondary: ['abs'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Get into a side plank on your forearm.',
        'Lower your hip toward the floor.',
        'Lift it back up above the starting line.',
        'Complete reps, then switch sides.'
      ],
      tips: [
        'Move slowly and keep your body in one plane.'
      ]
    },
    {
      id: 'heel-tap',
      name: 'Alternating Heel Tap',
      muscle: 'obliques',
      secondary: ['abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with knees bent and shoulders slightly lifted.',
        'Reach your right hand toward your right heel by crunching sideways.',
        'Return to center and reach to the left side.',
        'Keep alternating.'
      ],
      tips: [
        'Keep your shoulders off the floor throughout the set.'
      ]
    },
    {
      id: 'dumbbell-side-bend',
      name: 'Dumbbell Side Bend',
      muscle: 'obliques',
      secondary: ['lower back'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Stand holding a dumbbell in one hand at your side.',
        'Bend sideways toward the weight.',
        'Use your opposite obliques to pull yourself back upright.',
        'Complete reps and switch sides.'
      ],
      tips: [
        'Only hold one dumbbell at a time so the sides do not counterbalance.'
      ]
    },
    {
      id: 'landmine-rotation',
      name: 'Landmine Rotation',
      muscle: 'obliques',
      secondary: ['abs', 'shoulders'],
      equipment: 'landmine',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Hold the end of a landmine bar with both hands at arm\'s length above your head.',
        'Rotate the bar down to one hip in an arc.',
        'Bring it back up over your head and down to the other hip.',
        'Keep your arms extended throughout.'
      ],
      tips: [
        'Pivot your feet slightly to protect your knees.'
      ]
    },
    {
      id: 'windshield-wiper',
      name: 'Windshield Wiper',
      muscle: 'obliques',
      secondary: ['abs', 'hip flexors'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie on your back with arms out to the sides and legs raised vertically.',
        'Lower your legs to one side while keeping your shoulders down.',
        'Bring them back to center and lower to the other side.',
        'Continue alternating with control.'
      ],
      tips: [
        'Bend your knees to reduce the difficulty.'
      ]
    },
    {
      id: 'flutter-kick',
      name: 'Flutter Kick',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your back with legs straight and hands under your hips.',
        'Lift your heels a few inches off the floor.',
        'Kick your legs up and down in small, quick movements.',
        'Continue for the target time.'
      ],
      tips: [
        'Keep your lower back pressed into the floor.'
      ]
    },
    {
      id: 'toe-touch-crunch',
      name: 'Toe Touch Crunch',
      muscle: 'abs',
      secondary: [],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Lie on your back with legs pointing straight up.',
        'Reach your hands toward your toes, lifting your shoulders off the floor.',
        'Lower back down slowly.',
        'Repeat for the target reps.'
      ],
      tips: [
        'Keep your legs still and vertical.'
      ]
    },
    {
      id: 'plank-shoulder-tap',
      name: 'Plank Shoulder Tap',
      muscle: 'abs',
      secondary: ['shoulders', 'obliques'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Start in a high plank with feet hip width apart.',
        'Lift one hand and tap the opposite shoulder.',
        'Place it back down and switch hands.',
        'Keep your hips as still as possible.'
      ],
      tips: [
        'Widen your feet to make it easier.'
      ]
    },
    {
      id: 'bear-crawl',
      name: 'Bear Crawl',
      muscle: 'full body',
      secondary: ['shoulders', 'abs', 'quads'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'strength',
      met: 6,
      instructions: [
        'Start on all fours with knees hovering an inch above the floor.',
        'Move your right hand and left foot forward together.',
        'Then move your left hand and right foot.',
        'Continue crawling forward or backward for distance.'
      ],
      tips: [
        'Keep your back flat and hips low.'
      ]
    },
    {
      id: 'stir-the-pot',
      name: 'Stir the Pot',
      muscle: 'abs',
      secondary: ['shoulders', 'obliques'],
      equipment: 'stability ball',
      level: 'advanced',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Get into a plank with forearms on a stability ball.',
        'Move your forearms in small circles as if stirring a pot.',
        'Keep your hips and spine still.',
        'Switch directions halfway through.'
      ],
      tips: [
        'Small circles are harder to control than you think.'
      ]
    },
    {
      id: 'l-sit',
      name: 'L-Sit Hold',
      muscle: 'abs',
      secondary: ['hip flexors', 'triceps'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Sit between two parallettes or on the floor with hands beside your hips.',
        'Press down to lift your hips and legs off the floor.',
        'Hold your legs straight out in front, forming an L shape.',
        'Keep your shoulders pushed down.'
      ],
      tips: [
        'Tuck your knees to start if straight legs are too hard.'
      ]
    },
    {
      id: 'dragon-flag',
      name: 'Dragon Flag',
      muscle: 'abs',
      secondary: ['lower back', 'shoulders'],
      equipment: 'bench',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Lie on a bench and grip it behind your head.',
        'Lift your whole body up so only your upper back touches the bench.',
        'Lower your rigid body slowly toward the bench.',
        'Stop just before touching and raise back up.'
      ],
      tips: [
        'Master the slow lowering before attempting full reps.'
      ]
    },
    {
      id: 'medicine-ball-slam',
      name: 'Medicine Ball Slam',
      muscle: 'full body',
      secondary: ['abs', 'shoulders', 'back'],
      equipment: 'medicine ball',
      level: 'beginner',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand holding a slam ball overhead with arms extended.',
        'Slam the ball into the floor as hard as you can, hinging at the hips.',
        'Catch it on the bounce or pick it up.',
        'Return to standing and repeat.'
      ],
      tips: [
        'Use a ball designed for slamming that will not bounce back into your face.'
      ]
    },
    {
      id: 'burpee',
      name: 'Burpee',
      muscle: 'full body',
      secondary: ['chest', 'quads', 'cardio'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'cardio',
      met: 8,
      instructions: [
        'Stand tall, then squat down and place your hands on the floor.',
        'Jump your feet back into a plank and perform a push-up.',
        'Jump your feet forward to your hands.',
        'Explode up into a jump with arms overhead.'
      ],
      tips: [
        'Pace yourself so form stays clean.'
      ]
    },
    {
      id: 'thruster',
      name: 'Barbell Thruster',
      muscle: 'full body',
      secondary: ['quads', 'shoulders', 'glutes'],
      equipment: 'barbell',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Hold a barbell in the front rack position.',
        'Perform a full front squat.',
        'Drive up explosively and use that momentum to press the bar overhead.',
        'Lower the bar to your shoulders and go straight into the next squat.'
      ],
      tips: [
        'Make it one fluid motion rather than a squat then a press.'
      ]
    },
    {
      id: 'dumbbell-thruster',
      name: 'Dumbbell Thruster',
      muscle: 'full body',
      secondary: ['quads', 'shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 7,
      instructions: [
        'Hold dumbbells at your shoulders.',
        'Squat down until your thighs are parallel to the floor.',
        'Stand up explosively and press the dumbbells overhead.',
        'Lower them back to your shoulders as you descend.'
      ],
      tips: [
        'Keep your elbows high in the bottom of the squat.'
      ]
    },
    {
      id: 'power-clean',
      name: 'Power Clean',
      muscle: 'full body',
      secondary: ['traps', 'glutes', 'hamstrings', 'quads'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 8,
      instructions: [
        'Stand with the bar over your mid-foot and grip it just outside your knees.',
        'Lift the bar off the floor by extending your legs, keeping your back flat.',
        'As it passes your thighs, explosively extend your hips and shrug.',
        'Pull yourself under the bar and catch it on your shoulders in a quarter squat.',
        'Stand up to finish the rep.'
      ],
      tips: [
        'Learn this lift with an empty bar or a qualified coach.'
      ]
    },
    {
      id: 'hang-clean',
      name: 'Hang Clean',
      muscle: 'full body',
      secondary: ['traps', 'glutes', 'hamstrings'],
      equipment: 'barbell',
      level: 'advanced',
      type: 'strength',
      met: 8,
      instructions: [
        'Hold the bar at hip level with an overhand grip.',
        'Hinge slightly so the bar lowers to just above your knees.',
        'Explosively extend your hips and knees while shrugging.',
        'Drop under the bar and catch it in the front rack.'
      ],
      tips: [
        'Starting from the hang simplifies learning the clean.'
      ]
    },
    {
      id: 'kettlebell-clean-and-press',
      name: 'Kettlebell Clean and Press',
      muscle: 'full body',
      secondary: ['shoulders', 'glutes', 'hamstrings'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 7,
      instructions: [
        'Start with a kettlebell between your feet.',
        'Hike it back and drive your hips to clean it to the rack position.',
        'Press it overhead to full lockout.',
        'Lower to the rack, then back between your legs.'
      ],
      tips: [
        'Keep the bell close to your body during the clean.'
      ]
    },
    {
      id: 'turkish-get-up',
      name: 'Turkish Get-Up',
      muscle: 'full body',
      secondary: ['shoulders', 'abs', 'glutes'],
      equipment: 'kettlebell',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Lie on your back holding a kettlebell straight up in one hand.',
        'Roll onto your opposite elbow, then your hand.',
        'Lift your hips, sweep your leg under you into a kneeling position.',
        'Stand up while keeping the bell locked out overhead.',
        'Reverse the steps to return to the floor.'
      ],
      tips: [
        'Keep your eyes on the bell throughout.'
      ]
    },
    {
      id: 'kettlebell-snatch',
      name: 'Kettlebell Snatch',
      muscle: 'full body',
      secondary: ['shoulders', 'glutes', 'hamstrings'],
      equipment: 'kettlebell',
      level: 'advanced',
      type: 'strength',
      met: 9.8,
      instructions: [
        'Swing a kettlebell back between your legs with one hand.',
        'Drive your hips forward and pull the bell up close to your body.',
        'Punch your hand through so the bell lands softly on your forearm overhead.',
        'Lower it back between your legs and repeat.'
      ],
      tips: [
        'Master the swing and clean before attempting snatches.'
      ]
    },
    {
      id: 'man-maker',
      name: 'Man Maker',
      muscle: 'full body',
      secondary: ['chest', 'shoulders', 'quads'],
      equipment: 'dumbbell',
      level: 'advanced',
      type: 'strength',
      met: 8,
      instructions: [
        'Start in a plank holding dumbbells on the floor.',
        'Do a push-up, then a row with each arm.',
        'Jump your feet to your hands and clean the dumbbells to your shoulders.',
        'Perform a thruster, then return to the plank.'
      ],
      tips: [
        'Choose light weights; this exercise is very taxing.'
      ]
    },
    {
      id: 'sled-push',
      name: 'Sled Push',
      muscle: 'full body',
      secondary: ['quads', 'glutes', 'calves'],
      equipment: 'sled',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Grip the sled handles with arms extended and lean forward.',
        'Drive your legs, taking short powerful steps.',
        'Keep your back flat and your head neutral.',
        'Push for the target distance.'
      ],
      tips: [
        'Keep your hips low and drive through the balls of your feet.'
      ]
    },
    {
      id: 'sled-drag',
      name: 'Backward Sled Drag',
      muscle: 'quads',
      secondary: ['calves', 'full body'],
      equipment: 'sled',
      level: 'beginner',
      type: 'strength',
      met: 7,
      instructions: [
        'Attach straps to a sled and hold the handles facing it.',
        'Lean back and walk backward with small steps.',
        'Keep your knees bent and drive through your toes.',
        'Continue for the set distance.'
      ],
      tips: [
        'Easy on the knees and great for quad endurance.'
      ]
    },
    {
      id: 'battle-rope-waves',
      name: 'Battle Rope Waves',
      muscle: 'full body',
      secondary: ['shoulders', 'abs', 'cardio'],
      equipment: 'battle ropes',
      level: 'intermediate',
      type: 'cardio',
      met: 10,
      instructions: [
        'Hold one rope end in each hand and stand in a half squat.',
        'Rapidly raise and lower your arms alternately to create waves.',
        'Keep your core tight and knees bent.',
        'Continue for the target time.'
      ],
      tips: [
        'Keep the waves moving all the way to the anchor.'
      ]
    },
    {
      id: 'battle-rope-slams',
      name: 'Battle Rope Slams',
      muscle: 'full body',
      secondary: ['shoulders', 'abs'],
      equipment: 'battle ropes',
      level: 'intermediate',
      type: 'cardio',
      met: 10,
      instructions: [
        'Hold both rope ends and stand in an athletic stance.',
        'Lift both arms overhead together.',
        'Slam the ropes down to the floor forcefully.',
        'Repeat continuously.'
      ],
      tips: [
        'Use your whole body, not just your arms.'
      ]
    },
    {
      id: 'wall-ball',
      name: 'Wall Ball',
      muscle: 'full body',
      secondary: ['quads', 'shoulders', 'glutes'],
      equipment: 'medicine ball',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Stand facing a wall holding a medicine ball at your chest.',
        'Squat down until your thighs are parallel to the floor.',
        'Explode up and throw the ball to a target high on the wall.',
        'Catch it and go straight into the next squat.'
      ],
      tips: [
        'Use the leg drive to throw the ball; arms just guide it.'
      ]
    },
    {
      id: 'dumbbell-snatch',
      name: 'Dumbbell Snatch',
      muscle: 'full body',
      secondary: ['shoulders', 'glutes', 'hamstrings'],
      equipment: 'dumbbell',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Squat with a dumbbell between your feet held in one hand.',
        'Explosively extend your hips and knees, pulling the dumbbell up.',
        'Punch it overhead to a locked-out arm in one motion.',
        'Lower to the floor and repeat.'
      ],
      tips: [
        'Switch hands each set or each rep.'
      ]
    },
    {
      id: 'inchworm',
      name: 'Inchworm',
      muscle: 'full body',
      secondary: ['hamstrings', 'shoulders', 'abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'stretch',
      met: 3.5,
      instructions: [
        'Stand tall and hinge forward to place your hands on the floor.',
        'Walk your hands forward until you reach a high plank.',
        'Walk your feet up toward your hands, keeping legs as straight as possible.',
        'Stand up and repeat.'
      ],
      tips: [
        'A great dynamic warm-up for the whole body.'
      ]
    },
    {
      id: 'squat-to-press',
      name: 'Squat to Press',
      muscle: 'full body',
      secondary: ['quads', 'shoulders'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 6,
      instructions: [
        'Hold dumbbells at shoulder height.',
        'Squat down with control.',
        'Stand up and, once fully upright, press the dumbbells overhead.',
        'Lower and repeat.'
      ],
      tips: [
        'Unlike a thruster, finish the squat before pressing.'
      ]
    },
    {
      id: 'devil-press',
      name: 'Devil Press',
      muscle: 'full body',
      secondary: ['chest', 'shoulders', 'glutes'],
      equipment: 'dumbbell',
      level: 'advanced',
      type: 'strength',
      met: 9,
      instructions: [
        'Place two dumbbells on the floor and perform a burpee with hands on them.',
        'From the bottom, jump feet in and swing the dumbbells between your legs.',
        'Snap your hips to swing both dumbbells overhead in one motion.',
        'Lower and repeat.'
      ],
      tips: [
        'Keep your back flat as you swing the weights up.'
      ]
    },
    {
      id: 'sandbag-clean',
      name: 'Sandbag Clean',
      muscle: 'full body',
      secondary: ['back', 'glutes', 'biceps'],
      equipment: 'sandbag',
      level: 'intermediate',
      type: 'strength',
      met: 8,
      instructions: [
        'Straddle a sandbag and grip it on the sides.',
        'Hinge and lift it to your hips.',
        'Pop your hips and roll the bag up onto your chest.',
        'Drop it back down and repeat.'
      ],
      tips: [
        'The unstable load trains real-world strength.'
      ]
    },
    {
      id: 'tire-flip',
      name: 'Tire Flip',
      muscle: 'full body',
      secondary: ['glutes', 'hamstrings', 'chest'],
      equipment: 'tire',
      level: 'advanced',
      type: 'strength',
      met: 9,
      instructions: [
        'Squat down and grip the bottom of a large tire.',
        'Drive your chest into the tire and push with your legs to lift it.',
        'As it rises, switch your hands to push it over.',
        'Reset and repeat.'
      ],
      tips: [
        'Lift with your legs; do not try to deadlift the tire with a rounded back.'
      ]
    },
    {
      id: 'running-easy',
      name: 'Easy Run',
      muscle: 'cardio',
      secondary: ['quads', 'calves', 'hamstrings'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 8.3,
      instructions: [
        'Warm up with a few minutes of brisk walking.',
        'Run at a relaxed pace where you can hold a conversation.',
        'Keep your posture tall and your steps light and quick.',
        'Cool down with a few minutes of walking.'
      ],
      tips: [
        'Most of your weekly running should be at this easy effort.'
      ]
    },
    {
      id: 'running-tempo',
      name: 'Tempo Run',
      muscle: 'cardio',
      secondary: ['quads', 'calves', 'hamstrings'],
      equipment: 'none',
      level: 'intermediate',
      type: 'cardio',
      met: 10,
      instructions: [
        'Warm up with 10 minutes of easy running.',
        'Pick up the pace to a comfortably hard effort you could hold for about an hour.',
        'Hold that pace for the planned tempo block.',
        'Finish with easy running to cool down.'
      ],
      tips: [
        'Tempo runs raise your lactate threshold.'
      ]
    },
    {
      id: 'running-intervals',
      name: 'Running Intervals',
      muscle: 'cardio',
      secondary: ['quads', 'calves', 'glutes'],
      equipment: 'none',
      level: 'intermediate',
      type: 'cardio',
      met: 11,
      instructions: [
        'Warm up with easy jogging for 10 minutes.',
        'Run hard for the set interval distance or time.',
        'Recover with slow jogging or walking.',
        'Repeat for the planned number of intervals, then cool down.'
      ],
      tips: [
        'Keep each hard interval at a consistent pace.'
      ]
    },
    {
      id: 'sprints',
      name: 'Sprints',
      muscle: 'cardio',
      secondary: ['hamstrings', 'glutes', 'quads'],
      equipment: 'none',
      level: 'advanced',
      type: 'cardio',
      met: 12,
      instructions: [
        'Warm up thoroughly with jogging and dynamic drills.',
        'Sprint at near-maximum speed for 10 to 30 seconds.',
        'Walk back slowly to recover fully.',
        'Repeat for the planned number of sprints.'
      ],
      tips: [
        'Full recovery between sprints keeps quality high and reduces injury risk.'
      ]
    },
    {
      id: 'hill-sprints',
      name: 'Hill Sprints',
      muscle: 'cardio',
      secondary: ['glutes', 'calves', 'quads'],
      equipment: 'none',
      level: 'advanced',
      type: 'cardio',
      met: 12,
      instructions: [
        'Find a moderate hill and warm up with easy running.',
        'Sprint up the hill with powerful arm drive.',
        'Walk back down to recover.',
        'Repeat for the set number of repeats.'
      ],
      tips: [
        'Lean slightly into the hill from your ankles.'
      ]
    },
    {
      id: 'long-run',
      name: 'Long Run',
      muscle: 'cardio',
      secondary: ['quads', 'calves', 'hamstrings'],
      equipment: 'none',
      level: 'intermediate',
      type: 'cardio',
      met: 9,
      instructions: [
        'Start at a very easy pace.',
        'Settle into a steady effort you can sustain for the whole distance.',
        'Take water and fuel as needed for longer outings.',
        'Finish with a short walk and stretch.'
      ],
      tips: [
        'Increase your long run distance by no more than about 10 percent per week.'
      ]
    },
    {
      id: 'jog-walk-intervals',
      name: 'Jog/Walk Intervals',
      muscle: 'cardio',
      secondary: ['calves', 'quads'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 6,
      instructions: [
        'Walk briskly for 5 minutes to warm up.',
        'Alternate between a short jog and a recovery walk.',
        'Gradually lengthen the jogging portions over the weeks.',
        'Finish with 5 minutes of walking.'
      ],
      tips: [
        'This is the classic way for beginners to build up to continuous running.'
      ]
    },
    {
      id: 'brisk-walk',
      name: 'Brisk Walk',
      muscle: 'cardio',
      secondary: ['calves', 'glutes'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 4.3,
      instructions: [
        'Stand tall and swing your arms naturally.',
        'Walk at a pace that slightly raises your breathing.',
        'Land on your heel and roll through to your toes.',
        'Keep going for the planned duration.'
      ],
      tips: [
        'Walking is an underrated, low-impact way to boost daily activity.'
      ]
    },
    {
      id: 'incline-treadmill-walk',
      name: 'Incline Treadmill Walk',
      muscle: 'cardio',
      secondary: ['glutes', 'calves', 'hamstrings'],
      equipment: 'treadmill',
      level: 'beginner',
      type: 'cardio',
      met: 6,
      instructions: [
        'Set the treadmill to a moderate incline and a walking speed.',
        'Walk without holding onto the handrails.',
        'Keep your torso upright and take full strides.',
        'Maintain the pace for the target time.'
      ],
      tips: [
        'Holding the rails reduces the effort; let your arms swing.'
      ]
    },
    {
      id: 'treadmill-run',
      name: 'Treadmill Run',
      muscle: 'cardio',
      secondary: ['quads', 'calves'],
      equipment: 'treadmill',
      level: 'beginner',
      type: 'cardio',
      met: 9,
      instructions: [
        'Start the treadmill at a walking pace to warm up.',
        'Increase speed to your target running pace.',
        'Set a 1 percent incline to mimic outdoor running.',
        'Slow down gradually to cool down.'
      ],
      tips: [
        'Look forward rather than at your feet.'
      ]
    },
    {
      id: 'hiking',
      name: 'Hiking',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'calves'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 6,
      instructions: [
        'Choose a trail that matches your fitness level.',
        'Walk at a steady pace, shortening your stride on climbs.',
        'Use your arms or poles for balance on descents.',
        'Bring water and take breaks as needed.'
      ],
      tips: [
        'Supportive footwear makes a big difference on uneven ground.'
      ]
    },
    {
      id: 'stair-climber',
      name: 'Stair Climber',
      muscle: 'cardio',
      secondary: ['glutes', 'quads', 'calves'],
      equipment: 'machine',
      level: 'intermediate',
      type: 'cardio',
      met: 9,
      instructions: [
        'Step onto the machine and choose a steady speed.',
        'Climb with your whole foot on each step.',
        'Stand tall and only lightly touch the rails.',
        'Keep going for the target time.'
      ],
      tips: [
        'Leaning heavily on the rails cuts the workload dramatically.'
      ]
    },
    {
      id: 'stair-running',
      name: 'Stair Running',
      muscle: 'cardio',
      secondary: ['glutes', 'quads', 'calves'],
      equipment: 'none',
      level: 'intermediate',
      type: 'cardio',
      met: 15,
      instructions: [
        'Find a long flight of stairs.',
        'Run up quickly, landing on the balls of your feet.',
        'Walk back down carefully to recover.',
        'Repeat for the planned number of climbs.'
      ],
      tips: [
        'Take two steps at a time to emphasize the glutes.'
      ]
    },
    {
      id: 'cycling-outdoor',
      name: 'Outdoor Cycling',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'calves'],
      equipment: 'bike',
      level: 'beginner',
      type: 'cardio',
      met: 7.5,
      instructions: [
        'Adjust your saddle so your knee is slightly bent at the bottom of the pedal stroke.',
        'Start on flat terrain at an easy cadence.',
        'Ride at a steady, moderate effort.',
        'Cool down with easy spinning.'
      ],
      tips: [
        'Always wear a helmet and follow traffic rules.'
      ]
    },
    {
      id: 'stationary-bike',
      name: 'Stationary Bike',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'hamstrings'],
      equipment: 'bike',
      level: 'beginner',
      type: 'cardio',
      met: 7,
      instructions: [
        'Set the seat height so your leg is nearly straight at the bottom.',
        'Pedal at an easy resistance for a few minutes.',
        'Increase resistance to a moderate effort.',
        'Hold for the planned duration and then cool down.'
      ],
      tips: [
        'Aim for a cadence around 80 to 100 revolutions per minute.'
      ]
    },
    {
      id: 'spin-intervals',
      name: 'Spin Bike Intervals',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'calves'],
      equipment: 'bike',
      level: 'intermediate',
      type: 'cardio',
      met: 10,
      instructions: [
        'Warm up for 5 to 10 minutes at easy resistance.',
        'Increase resistance and pedal hard for 30 to 60 seconds.',
        'Recover with easy pedaling for an equal or longer period.',
        'Repeat for the set rounds.'
      ],
      tips: [
        'Stand up on the pedals during hard efforts for variety.'
      ]
    },
    {
      id: 'assault-bike',
      name: 'Air Bike',
      muscle: 'cardio',
      secondary: ['full body', 'quads', 'shoulders'],
      equipment: 'bike',
      level: 'intermediate',
      type: 'cardio',
      met: 11,
      instructions: [
        'Sit on the air bike and grab the moving handles.',
        'Push and pull the handles while pedaling.',
        'Increase effort for hard intervals.',
        'Slow down to recover between efforts.'
      ],
      tips: [
        'Resistance rises with effort, so it is always as hard as you make it.'
      ]
    },
    {
      id: 'rowing-machine',
      name: 'Rowing Machine',
      muscle: 'cardio',
      secondary: ['back', 'quads', 'biceps'],
      equipment: 'rower',
      level: 'beginner',
      type: 'cardio',
      met: 7,
      instructions: [
        'Sit on the rower, strap in your feet and grab the handle.',
        'Drive with your legs first, then lean back slightly, then pull the handle to your ribs.',
        'Return by extending your arms, leaning forward, then bending your knees.',
        'Keep a smooth, steady rhythm.'
      ],
      tips: [
        'Legs, body, arms on the drive; arms, body, legs on the recovery.'
      ]
    },
    {
      id: 'rowing-intervals',
      name: 'Rowing Intervals',
      muscle: 'cardio',
      secondary: ['back', 'quads', 'glutes'],
      equipment: 'rower',
      level: 'intermediate',
      type: 'cardio',
      met: 10,
      instructions: [
        'Warm up with 5 minutes of easy rowing.',
        'Row hard for a set distance or time.',
        'Recover with very easy strokes.',
        'Repeat for the planned rounds.'
      ],
      tips: [
        'Power comes mostly from the legs.'
      ]
    },
    {
      id: 'elliptical',
      name: 'Elliptical Trainer',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'shoulders'],
      equipment: 'machine',
      level: 'beginner',
      type: 'cardio',
      met: 5,
      instructions: [
        'Step onto the pedals and grab the moving handles.',
        'Start striding at a comfortable pace.',
        'Push and pull the handles to involve your upper body.',
        'Maintain a steady effort for the target time.'
      ],
      tips: [
        'A low-impact option that is easy on the joints.'
      ]
    },
    {
      id: 'swimming-freestyle',
      name: 'Freestyle Swimming',
      muscle: 'cardio',
      secondary: ['back', 'shoulders', 'abs'],
      equipment: 'pool',
      level: 'intermediate',
      type: 'cardio',
      met: 8,
      instructions: [
        'Float face down with your body long and flat.',
        'Alternate long arm strokes while kicking from the hips.',
        'Turn your head to the side to breathe every few strokes.',
        'Swim steady laps at a sustainable pace.'
      ],
      tips: [
        'Rotate your body with each stroke for a longer reach.'
      ]
    },
    {
      id: 'swimming-breaststroke',
      name: 'Breaststroke',
      muscle: 'cardio',
      secondary: ['chest', 'quads', 'adductors'],
      equipment: 'pool',
      level: 'beginner',
      type: 'cardio',
      met: 5.3,
      instructions: [
        'Glide face down with arms extended in front.',
        'Sweep your arms out and around, then bring your hands together under your chin.',
        'Kick your legs out and together in a frog-like motion.',
        'Glide briefly before the next stroke.'
      ],
      tips: [
        'Time your breath with the arm pull.'
      ]
    },
    {
      id: 'swimming-backstroke',
      name: 'Backstroke',
      muscle: 'cardio',
      secondary: ['back', 'shoulders'],
      equipment: 'pool',
      level: 'intermediate',
      type: 'cardio',
      met: 4.8,
      instructions: [
        'Float on your back with your body straight.',
        'Alternate arm strokes over your head into the water.',
        'Use a steady flutter kick.',
        'Keep your head still and look up.'
      ],
      tips: [
        'Keep your hips high to reduce drag.'
      ]
    },
    {
      id: 'water-aerobics',
      name: 'Water Aerobics',
      muscle: 'cardio',
      secondary: ['full body'],
      equipment: 'pool',
      level: 'beginner',
      type: 'cardio',
      met: 5.5,
      instructions: [
        'Stand in chest-deep water.',
        'Perform movements like jogging in place, jumping jacks and arm sweeps.',
        'Use the water\'s resistance to make each move work harder.',
        'Continue for the session time.'
      ],
      tips: [
        'Very joint-friendly and ideal for recovery days.'
      ]
    },
    {
      id: 'jump-rope',
      name: 'Jump Rope',
      muscle: 'cardio',
      secondary: ['calves', 'shoulders'],
      equipment: 'jump rope',
      level: 'beginner',
      type: 'cardio',
      met: 11,
      instructions: [
        'Hold the handles with the rope behind your heels.',
        'Swing the rope over your head using your wrists.',
        'Jump just high enough to clear the rope, landing on the balls of your feet.',
        'Keep a steady rhythm.'
      ],
      tips: [
        'Keep your elbows close to your sides.'
      ]
    },
    {
      id: 'double-unders',
      name: 'Double Unders',
      muscle: 'cardio',
      secondary: ['calves', 'shoulders'],
      equipment: 'jump rope',
      level: 'advanced',
      type: 'cardio',
      met: 12.3,
      instructions: [
        'Start with a basic jump rope rhythm.',
        'Jump slightly higher and spin the rope faster with your wrists.',
        'Let the rope pass under your feet twice per jump.',
        'Keep landings soft and consistent.'
      ],
      tips: [
        'Practice single-single-double patterns to learn the timing.'
      ]
    },
    {
      id: 'jumping-jack',
      name: 'Jumping Jack',
      muscle: 'cardio',
      secondary: ['calves', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Stand with feet together and arms at your sides.',
        'Jump your feet out wide while raising your arms overhead.',
        'Jump back to the start position.',
        'Repeat at a quick pace.'
      ],
      tips: [
        'Land softly on the balls of your feet.'
      ]
    },
    {
      id: 'high-knees',
      name: 'High Knees',
      muscle: 'cardio',
      secondary: ['hip flexors', 'quads', 'calves'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Stand tall with feet hip width apart.',
        'Run in place, driving your knees up to hip height.',
        'Pump your arms in rhythm.',
        'Continue for the target time.'
      ],
      tips: [
        'Stay on the balls of your feet.'
      ]
    },
    {
      id: 'butt-kicks',
      name: 'Butt Kicks',
      muscle: 'cardio',
      secondary: ['hamstrings', 'calves'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Stand tall and start jogging in place.',
        'Kick your heels up toward your glutes with each step.',
        'Keep your thighs pointing down.',
        'Continue at a quick pace.'
      ],
      tips: [
        'A useful dynamic warm-up for running.'
      ]
    },
    {
      id: 'skaters',
      name: 'Skaters',
      muscle: 'cardio',
      secondary: ['glutes', 'quads', 'abductors'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 7,
      instructions: [
        'Stand on one leg with a slight knee bend.',
        'Leap sideways onto the opposite foot.',
        'Land softly and swing the trailing leg behind you.',
        'Leap back to the other side.'
      ],
      tips: [
        'Stick each landing before the next jump if you need more control.'
      ]
    },
    {
      id: 'shadow-boxing',
      name: 'Shadow Boxing',
      muscle: 'cardio',
      secondary: ['shoulders', 'abs'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 7,
      instructions: [
        'Stand in a fighting stance with hands up by your face.',
        'Throw combinations of jabs, crosses, hooks and uppercuts.',
        'Move your feet and slip imaginary punches.',
        'Keep moving for timed rounds.'
      ],
      tips: [
        'Rotate your hips into each punch for power.'
      ]
    },
    {
      id: 'heavy-bag',
      name: 'Heavy Bag Boxing',
      muscle: 'cardio',
      secondary: ['shoulders', 'abs', 'back'],
      equipment: 'none',
      level: 'intermediate',
      type: 'cardio',
      met: 9,
      instructions: [
        'Wrap your hands and put on gloves.',
        'Stand in a fighting stance facing the bag.',
        'Throw punch combinations while moving around the bag.',
        'Work in timed rounds with short rests.'
      ],
      tips: [
        'Exhale sharply with each punch.'
      ]
    },
    {
      id: 'dance-cardio',
      name: 'Dance Cardio',
      muscle: 'cardio',
      secondary: ['full body'],
      equipment: 'none',
      level: 'beginner',
      type: 'cardio',
      met: 6,
      instructions: [
        'Put on upbeat music.',
        'Move continuously, mixing steps, arm movements and turns.',
        'Keep the intensity high enough to raise your heart rate.',
        'Continue for the planned duration.'
      ],
      tips: [
        'Fun is the point; any movement counts.'
      ]
    },
    {
      id: 'step-aerobics',
      name: 'Step Aerobics',
      muscle: 'cardio',
      secondary: ['quads', 'glutes', 'calves'],
      equipment: 'box',
      level: 'beginner',
      type: 'cardio',
      met: 7,
      instructions: [
        'Place a low step in front of you.',
        'Step up and down in patterns, alternating the leading foot.',
        'Add arm movements to raise the intensity.',
        'Continue for the session.'
      ],
      tips: [
        'Place your whole foot on the step each time.'
      ]
    },
    {
      id: 'lateral-line-hop',
      name: 'Lateral Line Hops',
      muscle: 'cardio',
      secondary: ['calves', 'quads'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand beside a line on the floor with feet together.',
        'Hop sideways over the line and back.',
        'Keep your hops quick and light.',
        'Continue for the target time.'
      ],
      tips: [
        'Minimize ground contact time.'
      ]
    },
    {
      id: 'cross-country-skiing',
      name: 'Cross-Country Ski Machine',
      muscle: 'cardio',
      secondary: ['full body', 'back', 'quads'],
      equipment: 'machine',
      level: 'intermediate',
      type: 'cardio',
      met: 9,
      instructions: [
        'Stand on the machine and grab the poles or handles.',
        'Glide your legs back and forth while pulling with your arms.',
        'Coordinate opposite arm and leg.',
        'Hold a steady pace for the target time.'
      ],
      tips: [
        'One of the most complete cardio movements available.'
      ]
    },
    {
      id: 'box-jump',
      name: 'Box Jump',
      muscle: 'quads',
      secondary: ['glutes', 'calves'],
      equipment: 'box',
      level: 'intermediate',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand facing a sturdy box with feet hip width apart.',
        'Swing your arms back and dip into a quarter squat.',
        'Jump explosively onto the box, landing softly in a squat.',
        'Stand up, then step down.'
      ],
      tips: [
        'Step down rather than jumping down to reduce stress on the joints.'
      ]
    },
    {
      id: 'jump-squat',
      name: 'Jump Squat',
      muscle: 'quads',
      secondary: ['glutes', 'calves'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand with feet shoulder width apart.',
        'Squat down to about parallel.',
        'Jump explosively as high as you can.',
        'Land softly and sink straight into the next squat.'
      ],
      tips: [
        'Land quietly; noise means poor shock absorption.'
      ]
    },
    {
      id: 'broad-jump',
      name: 'Broad Jump',
      muscle: 'glutes',
      secondary: ['quads', 'hamstrings', 'calves'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand with feet hip width apart.',
        'Swing your arms back and hinge your hips.',
        'Jump forward as far as possible.',
        'Land softly with knees bent, then reset.'
      ],
      tips: [
        'Stick the landing before taking the next jump.'
      ]
    },
    {
      id: 'tuck-jump',
      name: 'Tuck Jump',
      muscle: 'quads',
      secondary: ['abs', 'calves'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand tall with feet hip width apart.',
        'Jump straight up and pull your knees toward your chest.',
        'Extend your legs before landing.',
        'Land softly and go into the next jump.'
      ],
      tips: [
        'Keep your core tight to bring your knees higher.'
      ]
    },
    {
      id: 'jumping-lunge',
      name: 'Jumping Lunge',
      muscle: 'quads',
      secondary: ['glutes', 'hamstrings', 'calves'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Start in a lunge position.',
        'Jump up explosively and switch legs in midair.',
        'Land in a lunge with the opposite leg forward.',
        'Continue alternating.'
      ],
      tips: [
        'Keep your torso upright throughout.'
      ]
    },
    {
      id: 'lateral-bound',
      name: 'Lateral Bound',
      muscle: 'glutes',
      secondary: ['abductors', 'quads'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 7,
      instructions: [
        'Stand on your right leg.',
        'Push off powerfully to jump sideways to your left leg.',
        'Land softly and hold briefly.',
        'Bound back to the right.'
      ],
      tips: [
        'Focus on distance and a controlled landing.'
      ]
    },
    {
      id: 'depth-jump',
      name: 'Depth Jump',
      muscle: 'quads',
      secondary: ['glutes', 'calves'],
      equipment: 'box',
      level: 'advanced',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand on a low box.',
        'Step off and land on both feet.',
        'Immediately jump as high as possible upon landing.',
        'Land softly and reset.'
      ],
      tips: [
        'Minimize ground contact time between landing and jumping.'
      ]
    },
    {
      id: 'pogo-jump',
      name: 'Pogo Jump',
      muscle: 'calves',
      secondary: ['quads'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand with feet hip width apart.',
        'Bounce up and down using mainly your ankles.',
        'Keep your knees almost straight.',
        'Continue with quick, springy hops.'
      ],
      tips: [
        'Think of your ankles as stiff springs.'
      ]
    },
    {
      id: 'star-jump',
      name: 'Star Jump',
      muscle: 'full body',
      secondary: ['quads', 'shoulders'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Squat slightly with arms at your sides.',
        'Jump explosively, spreading your arms and legs into a star shape.',
        'Bring them back together before landing.',
        'Land softly and repeat.'
      ],
      tips: [
        'Land with bent knees to absorb impact.'
      ]
    },
    {
      id: 'single-leg-box-hop',
      name: 'Single-Leg Box Hop',
      muscle: 'quads',
      secondary: ['glutes', 'calves'],
      equipment: 'box',
      level: 'advanced',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Stand on one leg in front of a low box.',
        'Swing your arms and jump onto the box with the same leg.',
        'Land softly on one foot.',
        'Step down and repeat.'
      ],
      tips: [
        'Start with a very low box.'
      ]
    },
    {
      id: 'plyo-push-up',
      name: 'Plyometric Push-Up',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'bodyweight',
      level: 'advanced',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Start in a push-up position.',
        'Lower your chest to the floor.',
        'Push up explosively so your hands leave the ground.',
        'Land with soft elbows and repeat.'
      ],
      tips: [
        'Elevate your hands on a bench to make it easier.'
      ]
    },
    {
      id: 'medicine-ball-chest-pass',
      name: 'Medicine Ball Chest Pass',
      muscle: 'chest',
      secondary: ['triceps', 'shoulders'],
      equipment: 'medicine ball',
      level: 'beginner',
      type: 'plyometric',
      met: 6,
      instructions: [
        'Stand facing a wall holding a medicine ball at your chest.',
        'Step forward and explosively throw the ball against the wall.',
        'Catch it on the rebound.',
        'Reset and repeat.'
      ],
      tips: [
        'Extend your arms fully on each throw.'
      ]
    },
    {
      id: 'medicine-ball-rotational-throw',
      name: 'Medicine Ball Rotational Throw',
      muscle: 'obliques',
      secondary: ['abs', 'shoulders', 'glutes'],
      equipment: 'medicine ball',
      level: 'intermediate',
      type: 'plyometric',
      met: 6,
      instructions: [
        'Stand side-on to a wall holding a medicine ball at your hip.',
        'Rotate away from the wall to load up.',
        'Turn your hips and torso explosively to throw the ball at the wall.',
        'Catch it and repeat.'
      ],
      tips: [
        'Power comes from the hips, not the arms.'
      ]
    },
    {
      id: 'weighted-jump-squat',
      name: 'Weighted Jump Squat',
      muscle: 'quads',
      secondary: ['glutes', 'calves'],
      equipment: 'dumbbell',
      level: 'advanced',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Hold light dumbbells at your sides.',
        'Squat to a quarter or half depth.',
        'Jump explosively.',
        'Land softly and reset.'
      ],
      tips: [
        'Use light weights; speed is the goal.'
      ]
    },
    {
      id: 'frog-jump',
      name: 'Frog Jump',
      muscle: 'quads',
      secondary: ['glutes', 'adductors'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'plyometric',
      met: 8,
      instructions: [
        'Squat down with feet wide and hands touching the floor.',
        'Jump forward explosively.',
        'Land back in the deep squat with hands down.',
        'Continue jumping forward.'
      ],
      tips: [
        'Keep your chest up as you land.'
      ]
    },
    {
      id: 'squat-thrust',
      name: 'Squat Thrust',
      muscle: 'full body',
      secondary: ['quads', 'abs'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Stand tall, then squat and place your hands on the floor.',
        'Jump your feet back to a plank.',
        'Jump them back to your hands.',
        'Stand up and repeat.'
      ],
      tips: [
        'A burpee without the push-up and jump.'
      ]
    },
    {
      id: 'plank-jack',
      name: 'Plank Jack',
      muscle: 'abs',
      secondary: ['shoulders', 'abductors'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 8,
      instructions: [
        'Start in a high plank with feet together.',
        'Jump your feet wide and then back together.',
        'Keep your hips steady and core tight.',
        'Continue at a quick pace.'
      ],
      tips: [
        'Do not let your hips bounce up.'
      ]
    },
    {
      id: 'lateral-shuffle',
      name: 'Lateral Shuffle',
      muscle: 'cardio',
      secondary: ['abductors', 'quads'],
      equipment: 'bodyweight',
      level: 'beginner',
      type: 'cardio',
      met: 7,
      instructions: [
        'Get into an athletic stance with knees bent.',
        'Shuffle sideways several steps without crossing your feet.',
        'Change direction and shuffle back.',
        'Continue for the target time.'
      ],
      tips: [
        'Stay low throughout.'
      ]
    },
    {
      id: 'sprawl',
      name: 'Sprawl',
      muscle: 'full body',
      secondary: ['abs', 'quads', 'cardio'],
      equipment: 'bodyweight',
      level: 'intermediate',
      type: 'cardio',
      met: 9,
      instructions: [
        'Stand in an athletic stance.',
        'Drop your hands to the floor and kick your legs back, lowering your hips toward the floor.',
        'Quickly bring your feet back under you.',
        'Return to standing and repeat.'
      ],
      tips: [
        'A wrestling-inspired move that spikes the heart rate.'
      ]
    },
    {
      id: 'bounding',
      name: 'Bounding',
      muscle: 'glutes',
      secondary: ['quads', 'calves', 'hamstrings'],
      equipment: 'none',
      level: 'advanced',
      type: 'plyometric',
      met: 9,
      instructions: [
        'Start with a light jog.',
        'Take long, exaggerated running strides, driving your knee up.',
        'Spend as much time as possible in the air on each stride.',
        'Continue for the set distance.'
      ],
      tips: [
        'Drive your arms in sync with the opposite leg.'
      ]
    },
    {
      id: 'standing-hamstring-stretch',
      name: 'Standing Hamstring Stretch',
      muscle: 'hamstrings',
      secondary: ['calves', 'lower back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Stand tall and place one heel on a low step with the leg straight.',
        'Hinge forward from your hips with a flat back.',
        'Stop when you feel a gentle stretch behind your thigh.',
        'Hold for 20 to 30 seconds, then switch legs.'
      ],
      tips: [
        'Point your toes up to add a calf stretch.'
      ]
    },
    {
      id: 'seated-forward-fold',
      name: 'Seated Forward Fold',
      muscle: 'hamstrings',
      secondary: ['lower back', 'calves'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Sit on the floor with legs straight in front of you.',
        'Inhale and lengthen your spine.',
        'Exhale and fold forward from your hips, reaching toward your feet.',
        'Hold and breathe slowly.'
      ],
      tips: [
        'Bend your knees slightly if your lower back rounds a lot.'
      ]
    },
    {
      id: 'lying-hamstring-stretch',
      name: 'Lying Hamstring Stretch',
      muscle: 'hamstrings',
      secondary: ['calves'],
      equipment: 'band',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie on your back and loop a band or towel around one foot.',
        'Raise that leg toward the ceiling while keeping it straight.',
        'Gently pull until you feel a stretch.',
        'Hold, then switch legs.'
      ],
      tips: [
        'Keep the opposite leg flat on the floor.'
      ]
    },
    {
      id: 'standing-quad-stretch',
      name: 'Standing Quad Stretch',
      muscle: 'quads',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Stand tall and hold a wall for balance if needed.',
        'Bend one knee and grab your ankle behind you.',
        'Gently pull your heel toward your glutes, keeping knees together.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Tuck your pelvis under for a deeper stretch.'
      ]
    },
    {
      id: 'couch-stretch',
      name: 'Couch Stretch',
      muscle: 'hip flexors',
      secondary: ['quads'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Kneel with your back knee near a wall or couch and your shin running up it.',
        'Step the other foot forward into a lunge.',
        'Squeeze your glutes and lift your torso upright.',
        'Hold for one to two minutes, then switch.'
      ],
      tips: [
        'Intense but very effective for tight hip flexors from sitting.'
      ]
    },
    {
      id: 'kneeling-hip-flexor-stretch',
      name: 'Kneeling Hip Flexor Stretch',
      muscle: 'hip flexors',
      secondary: ['quads'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Kneel on one knee with the other foot in front, both knees at 90 degrees.',
        'Tuck your pelvis and squeeze the glute of the kneeling leg.',
        'Shift your hips forward slightly until you feel a stretch in the front of the hip.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Raise the arm on the kneeling side overhead to deepen it.'
      ]
    },
    {
      id: 'pigeon-pose',
      name: 'Pigeon Pose',
      muscle: 'glutes',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'From all fours, bring one knee forward behind your wrist and angle the shin across.',
        'Extend the other leg straight back.',
        'Square your hips and lower your torso over the front leg.',
        'Hold for 30 to 60 seconds, then switch.'
      ],
      tips: [
        'Place a cushion under your hip if it does not reach the floor.'
      ]
    },
    {
      id: 'figure-four-stretch',
      name: 'Figure-Four Stretch',
      muscle: 'glutes',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie on your back with knees bent.',
        'Cross one ankle over the opposite knee.',
        'Pull the bottom leg toward your chest.',
        'Hold, then switch sides.'
      ],
      tips: [
        'A gentler alternative to pigeon pose.'
      ]
    },
    {
      id: 'butterfly-stretch',
      name: 'Butterfly Stretch',
      muscle: 'adductors',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Sit with the soles of your feet together and knees falling out.',
        'Hold your feet and sit tall.',
        'Gently press your knees toward the floor with your elbows.',
        'Hold and breathe.'
      ],
      tips: [
        'Bring your heels closer for a deeper stretch.'
      ]
    },
    {
      id: 'frog-stretch',
      name: 'Frog Stretch',
      muscle: 'adductors',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Start on all fours and slide your knees wide apart.',
        'Keep your ankles in line with your knees.',
        'Rock your hips back slowly until you feel a stretch in your inner thighs.',
        'Hold, breathing deeply.'
      ],
      tips: [
        'Use padding under your knees.'
      ]
    },
    {
      id: 'calf-stretch-wall',
      name: 'Wall Calf Stretch',
      muscle: 'calves',
      secondary: [],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Stand facing a wall with hands on it.',
        'Step one foot back with the leg straight and heel down.',
        'Lean into the wall until you feel a calf stretch.',
        'Hold, then switch.'
      ],
      tips: [
        'Bend the back knee slightly to target the lower calf.'
      ]
    },
    {
      id: 'downward-dog',
      name: 'Downward Dog',
      muscle: 'hamstrings',
      secondary: ['calves', 'shoulders', 'back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Start on all fours with hands slightly ahead of your shoulders.',
        'Lift your hips up and back to form an inverted V.',
        'Press your heels toward the floor and lengthen your spine.',
        'Hold and breathe.'
      ],
      tips: [
        'Bend your knees to keep a straight back if your hamstrings are tight.'
      ]
    },
    {
      id: 'childs-pose',
      name: 'Child\'s Pose',
      muscle: 'lower back',
      secondary: ['back', 'shoulders'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Kneel with big toes touching and knees apart.',
        'Sit back on your heels.',
        'Walk your hands forward and rest your forehead on the floor.',
        'Breathe deeply and relax.'
      ],
      tips: [
        'A great resting position between harder poses.'
      ]
    },
    {
      id: 'cat-cow',
      name: 'Cat-Cow',
      muscle: 'lower back',
      secondary: ['back', 'abs'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Start on all fours with a neutral spine.',
        'Inhale as you drop your belly and lift your chest and tailbone.',
        'Exhale as you round your back toward the ceiling and tuck your chin.',
        'Flow between the two positions slowly.'
      ],
      tips: [
        'Match each movement with your breath.'
      ]
    },
    {
      id: 'cobra-stretch',
      name: 'Cobra Stretch',
      muscle: 'abs',
      secondary: ['lower back', 'hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie face down with hands under your shoulders.',
        'Press up gently, lifting your chest while hips stay on the floor.',
        'Keep your shoulders away from your ears.',
        'Hold, then lower down.'
      ],
      tips: [
        'Only go as high as is comfortable for your lower back.'
      ]
    },
    {
      id: 'knees-to-chest',
      name: 'Knees-to-Chest Stretch',
      muscle: 'lower back',
      secondary: ['glutes'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Lie on your back.',
        'Pull both knees into your chest with your hands.',
        'Rock gently side to side if it feels good.',
        'Hold and breathe.'
      ],
      tips: [
        'Simple relief for a stiff lower back.'
      ]
    },
    {
      id: 'supine-spinal-twist',
      name: 'Supine Spinal Twist',
      muscle: 'obliques',
      secondary: ['lower back', 'glutes'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Lie on your back with arms out to the sides.',
        'Bring one knee across your body toward the floor.',
        'Turn your head the opposite direction.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Keep both shoulders on the floor.'
      ]
    },
    {
      id: 'seated-spinal-twist',
      name: 'Seated Spinal Twist',
      muscle: 'obliques',
      secondary: ['lower back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Sit with legs straight, then cross one foot over the opposite knee.',
        'Hug the raised knee with the opposite arm.',
        'Rotate your torso toward the bent knee.',
        'Hold, then switch.'
      ],
      tips: [
        'Grow tall through your spine before each twist.'
      ]
    },
    {
      id: 'thread-the-needle',
      name: 'Thread the Needle',
      muscle: 'back',
      secondary: ['shoulders', 'traps'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Start on all fours.',
        'Slide one arm under your body, palm up, lowering that shoulder to the floor.',
        'Rest your head on the mat and hold.',
        'Return and switch sides.'
      ],
      tips: [
        'Excellent for upper-back stiffness.'
      ]
    },
    {
      id: 'doorway-chest-stretch',
      name: 'Doorway Chest Stretch',
      muscle: 'chest',
      secondary: ['shoulders'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Stand in a doorway with forearms on the frame and elbows at shoulder height.',
        'Step forward slowly until you feel a stretch across your chest.',
        'Hold for 20 to 30 seconds.',
        'Step back to release.'
      ],
      tips: [
        'Change elbow height to stretch different chest fibers.'
      ]
    },
    {
      id: 'cross-body-shoulder-stretch',
      name: 'Cross-Body Shoulder Stretch',
      muscle: 'shoulders',
      secondary: ['back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Bring one arm across your chest.',
        'Use the other hand to press it gently toward your body.',
        'Hold for 20 to 30 seconds.',
        'Switch arms.'
      ],
      tips: [
        'Keep the stretched shoulder down, away from your ear.'
      ]
    },
    {
      id: 'overhead-triceps-stretch',
      name: 'Overhead Triceps Stretch',
      muscle: 'triceps',
      secondary: ['shoulders'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Raise one arm overhead and bend the elbow so your hand drops behind your head.',
        'Use the other hand to gently push the elbow back.',
        'Hold for 20 to 30 seconds.',
        'Switch arms.'
      ],
      tips: [
        'Keep your head upright.'
      ]
    },
    {
      id: 'biceps-wall-stretch',
      name: 'Biceps Wall Stretch',
      muscle: 'biceps',
      secondary: ['chest', 'shoulders'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Place your palm flat on a wall behind you at shoulder height, fingers pointing back.',
        'Slowly turn your body away from the wall.',
        'Stop when you feel a stretch along your biceps.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Keep your arm straight.'
      ]
    },
    {
      id: 'wrist-flexor-stretch',
      name: 'Wrist Flexor Stretch',
      muscle: 'forearms',
      secondary: [],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Extend one arm forward with palm facing up.',
        'Use the other hand to pull your fingers back gently.',
        'Hold for 20 to 30 seconds.',
        'Switch hands.'
      ],
      tips: [
        'Great for anyone who types or grips a lot.'
      ]
    },
    {
      id: 'neck-side-stretch',
      name: 'Neck Side Stretch',
      muscle: 'neck',
      secondary: ['traps'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Sit or stand tall.',
        'Tilt your head toward one shoulder.',
        'Gently place your hand on your head to add light pressure.',
        'Hold, then switch sides.'
      ],
      tips: [
        'Keep your opposite shoulder relaxed and down.'
      ]
    },
    {
      id: 'upper-trap-stretch',
      name: 'Upper Trap Stretch',
      muscle: 'traps',
      secondary: ['neck'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Sit tall and hold the edge of your chair with one hand.',
        'Tilt your head away and slightly forward.',
        'Feel the stretch along the side and back of your neck.',
        'Hold, then switch.'
      ],
      tips: [
        'Breathe slowly; never force neck stretches.'
      ]
    },
    {
      id: 'chin-tuck',
      name: 'Chin Tuck',
      muscle: 'neck',
      secondary: ['traps'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Sit or stand with your back straight.',
        'Draw your chin straight back as if making a double chin.',
        'Hold for a few seconds.',
        'Relax and repeat.'
      ],
      tips: [
        'A simple fix for forward-head posture.'
      ]
    },
    {
      id: 'worlds-greatest-stretch',
      name: 'World\'s Greatest Stretch',
      muscle: 'hip flexors',
      secondary: ['hamstrings', 'obliques', 'back'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 3,
      instructions: [
        'Step into a deep lunge with your right foot forward.',
        'Place your left hand on the floor and drop your right elbow toward your instep.',
        'Rotate your right arm up toward the ceiling.',
        'Return and repeat on the other side.'
      ],
      tips: [
        'A complete warm-up drill in a single movement.'
      ]
    },
    {
      id: 'hip-90-90',
      name: '90/90 Hip Switch',
      muscle: 'glutes',
      secondary: ['hip flexors', 'adductors'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Sit with both knees bent at 90 degrees, one leg in front and one to the side.',
        'Sit tall and lean slightly over the front shin.',
        'Rotate both knees to the other side to switch positions.',
        'Continue switching slowly.'
      ],
      tips: [
        'Use your hands behind you for support at first.'
      ]
    },
    {
      id: 'deep-squat-hold',
      name: 'Deep Squat Hold',
      muscle: 'hip flexors',
      secondary: ['adductors', 'calves', 'lower back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Stand with feet slightly wider than shoulders and toes turned out.',
        'Sink into the deepest squat you can with heels down.',
        'Use your elbows to push your knees out.',
        'Hold and breathe.'
      ],
      tips: [
        'Hold a support in front of you if balance is an issue.'
      ]
    },
    {
      id: 'leg-swings',
      name: 'Leg Swings',
      muscle: 'hip flexors',
      secondary: ['hamstrings', 'glutes'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 3,
      instructions: [
        'Hold a wall for balance and stand on one leg.',
        'Swing the other leg forward and back in a controlled arc.',
        'Gradually increase the range.',
        'Switch legs and also try side-to-side swings.'
      ],
      tips: [
        'Use as part of a dynamic warm-up before running or leg day.'
      ]
    },
    {
      id: 'arm-circles',
      name: 'Arm Circles',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.8,
      instructions: [
        'Stand with arms out to the sides at shoulder height.',
        'Make small circles, gradually increasing their size.',
        'Reverse the direction after the set time.',
        'Keep your shoulders relaxed.'
      ],
      tips: [
        'A simple shoulder warm-up.'
      ]
    },
    {
      id: 'hip-circles',
      name: 'Hip Circles',
      muscle: 'hip flexors',
      secondary: ['glutes', 'lower back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Stand with hands on hips and feet shoulder width apart.',
        'Rotate your hips in a large circle.',
        'Complete reps, then reverse direction.',
        'Keep your upper body steady.'
      ],
      tips: [
        'Loosens the hips before training.'
      ]
    },
    {
      id: 'shoulder-dislocates',
      name: 'Band Shoulder Pass-Through',
      muscle: 'shoulders',
      secondary: ['chest', 'back'],
      equipment: 'band',
      level: 'beginner',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Hold a long band or stick with a very wide grip in front of your hips.',
        'With straight arms, raise it overhead and behind you.',
        'Bring it back to the front along the same path.',
        'Narrow your grip gradually as mobility improves.'
      ],
      tips: [
        'Never force the range; go only where you are comfortable.'
      ]
    },
    {
      id: 'wall-slide',
      name: 'Wall Slide',
      muscle: 'shoulders',
      secondary: ['traps', 'back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Stand with your back against a wall and arms in a goalpost position.',
        'Keep your forearms and wrists touching the wall.',
        'Slide your arms up overhead.',
        'Slide back down and repeat.'
      ],
      tips: [
        'Keep your lower back flat against the wall.'
      ]
    },
    {
      id: 'thoracic-extension-foam-roller',
      name: 'Thoracic Extension on Foam Roller',
      muscle: 'back',
      secondary: ['shoulders'],
      equipment: 'foam roller',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie with a foam roller across your upper back.',
        'Support your head with your hands.',
        'Gently extend backward over the roller.',
        'Move the roller up a few inches and repeat.'
      ],
      tips: [
        'Keep your hips on the floor.'
      ]
    },
    {
      id: 'foam-roll-quads',
      name: 'Quad Foam Roll',
      muscle: 'quads',
      secondary: ['hip flexors'],
      equipment: 'foam roller',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie face down with a foam roller under your thighs.',
        'Support yourself on your forearms.',
        'Roll slowly from hips to just above the knees.',
        'Pause on tender spots for a few breaths.'
      ],
      tips: [
        'Roll one leg at a time for more pressure.'
      ]
    },
    {
      id: 'foam-roll-it-band',
      name: 'Outer Thigh Foam Roll',
      muscle: 'abductors',
      secondary: ['quads'],
      equipment: 'foam roller',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie on your side with a foam roller under your outer thigh.',
        'Support yourself with your hands and top leg.',
        'Roll from your hip to just above the knee.',
        'Switch sides.'
      ],
      tips: [
        'Move slowly; this area is often very tender.'
      ]
    },
    {
      id: 'foam-roll-upper-back',
      name: 'Upper Back Foam Roll',
      muscle: 'back',
      secondary: ['traps'],
      equipment: 'foam roller',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Lie on your back with a foam roller under your shoulder blades.',
        'Cross your arms over your chest.',
        'Lift your hips and roll from mid back to upper back.',
        'Keep your neck relaxed.'
      ],
      tips: [
        'Avoid rolling directly on your lower back.'
      ]
    },
    {
      id: 'foam-roll-calves',
      name: 'Calf Foam Roll',
      muscle: 'calves',
      secondary: [],
      equipment: 'foam roller',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Sit with a foam roller under your calves.',
        'Lift your hips with your hands.',
        'Roll from ankles to just below the knees.',
        'Cross one leg over the other for more pressure.'
      ],
      tips: [
        'Rotate your foot in and out to hit different areas.'
      ]
    },
    {
      id: 'ankle-mobility-drill',
      name: 'Knee-to-Wall Ankle Drill',
      muscle: 'calves',
      secondary: [],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Kneel facing a wall with one foot a few inches from it.',
        'Drive your knee forward to touch the wall while keeping your heel down.',
        'Return and repeat.',
        'Move your foot back as mobility improves.'
      ],
      tips: [
        'Better ankle mobility helps squat depth.'
      ]
    },
    {
      id: 'scorpion-stretch',
      name: 'Scorpion Stretch',
      muscle: 'hip flexors',
      secondary: ['lower back', 'chest'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Lie face down with arms out to the sides.',
        'Lift one leg and reach it across your body toward the opposite hand.',
        'Return to the start.',
        'Alternate sides.'
      ],
      tips: [
        'Move slowly and only as far as comfortable.'
      ]
    },
    {
      id: 'lizard-pose',
      name: 'Lizard Pose',
      muscle: 'hip flexors',
      secondary: ['adductors', 'hamstrings'],
      equipment: 'none',
      level: 'intermediate',
      type: 'stretch',
      met: 2.5,
      instructions: [
        'Step into a deep lunge with your front foot outside your hand.',
        'Lower your back knee to the floor.',
        'Sink your hips forward and down.',
        'Hold, then switch.'
      ],
      tips: [
        'Lower onto your forearms for a deeper stretch.'
      ]
    },
    {
      id: 'happy-baby',
      name: 'Happy Baby',
      muscle: 'adductors',
      secondary: ['lower back', 'hamstrings'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Lie on your back and draw your knees toward your armpits.',
        'Hold the outsides of your feet with soles facing the ceiling.',
        'Gently pull your knees toward the floor.',
        'Rock side to side if desired.'
      ],
      tips: [
        'Keep your lower back on the floor.'
      ]
    },
    {
      id: 'standing-side-bend',
      name: 'Standing Side Bend',
      muscle: 'obliques',
      secondary: ['back'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2.3,
      instructions: [
        'Stand with feet hip width apart and arms overhead.',
        'Grab one wrist and lean to the opposite side.',
        'Feel the stretch along your side.',
        'Hold, then switch.'
      ],
      tips: [
        'Keep your hips steady and avoid leaning forward.'
      ]
    },
    {
      id: 'sun-salutation',
      name: 'Sun Salutation',
      muscle: 'full body',
      secondary: ['hamstrings', 'shoulders', 'abs'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 3.3,
      instructions: [
        'Stand tall and raise your arms overhead.',
        'Fold forward and place your hands on the floor.',
        'Step back to a plank, lower down and press into cobra.',
        'Push back to downward dog, then walk your feet forward and rise up.'
      ],
      tips: [
        'Flow with your breath, one movement per inhale or exhale.'
      ]
    },
    {
      id: 'sleeper-stretch',
      name: 'Sleeper Stretch',
      muscle: 'shoulders',
      secondary: [],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 2,
      instructions: [
        'Lie on your side with your bottom arm out in front at shoulder height and elbow bent to 90 degrees.',
        'Use your top hand to gently press your bottom forearm toward the floor.',
        'Hold for 30 seconds.',
        'Switch sides.'
      ],
      tips: [
        'Stretches the back of the shoulder capsule.'
      ]
    },
    {
      id: 'spiderman-lunge',
      name: 'Spiderman Lunge',
      muscle: 'hip flexors',
      secondary: ['adductors', 'glutes'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 3,
      instructions: [
        'Start in a high plank.',
        'Step one foot outside the same-side hand.',
        'Sink your hips down and hold briefly.',
        'Return to plank and switch sides.'
      ],
      tips: [
        'Keep your back leg straight.'
      ]
    },
    {
      id: 'walking-knee-hug',
      name: 'Walking Knee Hug',
      muscle: 'glutes',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 3,
      instructions: [
        'Walk forward and pull one knee toward your chest.',
        'Rise up on the toes of your standing foot.',
        'Release and step forward.',
        'Repeat on the other side.'
      ],
      tips: [
        'A dynamic warm-up for hips and glutes.'
      ]
    },
    {
      id: 'frankenstein-walk',
      name: 'Frankenstein Walk',
      muscle: 'hamstrings',
      secondary: ['hip flexors'],
      equipment: 'none',
      level: 'beginner',
      type: 'stretch',
      met: 3,
      instructions: [
        'Walk forward with arms extended in front of you.',
        'Kick one leg straight up toward your hand.',
        'Step forward and repeat with the other leg.',
        'Keep your torso upright.'
      ],
      tips: [
        'Kick only as high as your flexibility allows.'
      ]
    },
    {
      id: 'kettlebell-goblet-reverse-lunge',
      name: 'Kettlebell Goblet Reverse Lunge',
      muscle: 'quads',
      secondary: ['glutes', 'abs'],
      equipment: 'kettlebell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold a kettlebell by the horns at your chest.',
        'Step one foot back and lower into a lunge.',
        'Drive through the front heel to return.',
        'Alternate legs each rep.'
      ],
      tips: [
        'The front-loaded weight helps keep your torso upright.'
      ]
    },
    {
      id: 'kettlebell-deadlift',
      name: 'Kettlebell Deadlift',
      muscle: 'glutes',
      secondary: ['hamstrings', 'lower back'],
      equipment: 'kettlebell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Stand with a kettlebell between your feet.',
        'Hinge at your hips and grab the handle with both hands.',
        'Flatten your back and stand up by driving your hips forward.',
        'Lower the bell back to the floor with control.'
      ],
      tips: [
        'The perfect first step before learning the swing.'
      ]
    },
    {
      id: 'kettlebell-halo',
      name: 'Kettlebell Halo',
      muscle: 'shoulders',
      secondary: ['traps', 'abs'],
      equipment: 'kettlebell',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Hold a light kettlebell upside down by the horns at chest height.',
        'Circle it around your head, keeping it close.',
        'Return to the front and reverse direction.',
        'Keep your core tight and hips still.'
      ],
      tips: [
        'Great shoulder warm-up and mobility drill.'
      ]
    },
    {
      id: 'kettlebell-windmill',
      name: 'Kettlebell Windmill',
      muscle: 'obliques',
      secondary: ['shoulders', 'hamstrings'],
      equipment: 'kettlebell',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Press a kettlebell overhead with one arm and turn your feet away from it.',
        'Push your hip out toward the bell side and hinge down to the opposite side.',
        'Reach your free hand toward your foot while watching the bell.',
        'Return to standing.'
      ],
      tips: [
        'Keep the overhead arm locked and vertical.'
      ]
    },
    {
      id: 'kettlebell-front-rack-carry',
      name: 'Kettlebell Front Rack Carry',
      muscle: 'abs',
      secondary: ['shoulders', 'forearms', 'traps'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 5,
      instructions: [
        'Clean two kettlebells to the rack position on your chest.',
        'Stand tall with elbows tucked.',
        'Walk forward with steady steps.',
        'Set the bells down at the end.'
      ],
      tips: [
        'Breathe behind the brace; do not hold your breath.'
      ]
    },
    {
      id: 'suitcase-carry',
      name: 'Suitcase Carry',
      muscle: 'obliques',
      secondary: ['forearms', 'traps'],
      equipment: 'dumbbell',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold one heavy dumbbell or kettlebell at your side.',
        'Stand tall without leaning toward the weight.',
        'Walk for the target distance.',
        'Switch hands and walk back.'
      ],
      tips: [
        'An excellent anti-lateral-flexion core exercise.'
      ]
    },
    {
      id: 'kettlebell-high-pull',
      name: 'Kettlebell High Pull',
      muscle: 'traps',
      secondary: ['shoulders', 'glutes'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 7,
      instructions: [
        'Stand with a kettlebell between your feet and grip it with one hand.',
        'Hike it back, then drive your hips forward.',
        'Pull the bell up to chest height, leading with the elbow.',
        'Let it swing back down and repeat.'
      ],
      tips: [
        'Keep the elbow higher than the wrist at the top.'
      ]
    },
    {
      id: 'kettlebell-figure-eight',
      name: 'Kettlebell Figure Eight',
      muscle: 'full body',
      secondary: ['abs', 'forearms'],
      equipment: 'kettlebell',
      level: 'intermediate',
      type: 'strength',
      met: 6,
      instructions: [
        'Stand in a wide stance with knees bent and torso hinged.',
        'Pass a kettlebell between your legs from one hand to the other.',
        'Bring it around the outside of your leg and pass it back through.',
        'Continue in a figure-eight pattern.'
      ],
      tips: [
        'Keep your back flat and hips low.'
      ]
    },
    {
      id: 'band-face-pull',
      name: 'Band Face Pull',
      muscle: 'shoulders',
      secondary: ['traps', 'back'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Anchor a band at face height and hold both ends.',
        'Step back to create tension.',
        'Pull the band toward your face, separating your hands.',
        'Return slowly.'
      ],
      tips: [
        'Perfect home alternative to the cable face pull.'
      ]
    },
    {
      id: 'band-row',
      name: 'Resistance Band Row',
      muscle: 'back',
      secondary: ['biceps'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Anchor a band at chest height or loop it around your feet while seated.',
        'Hold the ends with arms extended.',
        'Row your hands toward your ribs.',
        'Return slowly.'
      ],
      tips: [
        'Squeeze your shoulder blades at the end of each rep.'
      ]
    },
    {
      id: 'band-squat',
      name: 'Banded Squat',
      muscle: 'quads',
      secondary: ['glutes'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 4,
      instructions: [
        'Stand on a band and hold the handles at your shoulders.',
        'Squat down until your thighs are near parallel.',
        'Stand up against the resistance.',
        'Repeat.'
      ],
      tips: [
        'The band adds resistance where you are strongest at the top.'
      ]
    },
    {
      id: 'band-good-morning',
      name: 'Band Good Morning',
      muscle: 'hamstrings',
      secondary: ['glutes', 'lower back'],
      equipment: 'band',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Stand on a band and loop the other end behind your neck.',
        'Hinge at your hips with soft knees.',
        'Lower your torso until you feel a hamstring stretch.',
        'Stand back up by driving hips forward.'
      ],
      tips: [
        'Keep your back flat throughout.'
      ]
    },
    {
      id: 'landmine-squat',
      name: 'Landmine Squat',
      muscle: 'quads',
      secondary: ['glutes', 'abs'],
      equipment: 'landmine',
      level: 'beginner',
      type: 'strength',
      met: 5,
      instructions: [
        'Hold the end of a landmine bar at your chest with both hands.',
        'Stand with feet shoulder width apart, leaning slightly into the bar.',
        'Squat down while keeping your chest up.',
        'Stand back up.'
      ],
      tips: [
        'A friendly squat variation for beginners.'
      ]
    },
    {
      id: 'smith-machine-shoulder-press',
      name: 'Smith Machine Shoulder Press',
      muscle: 'shoulders',
      secondary: ['triceps'],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Set a bench upright under the Smith bar.',
        'Unhook the bar at shoulder level.',
        'Press it overhead to near lockout.',
        'Lower back to chin level.'
      ],
      tips: [
        'Position the bench so the bar passes just in front of your face.'
      ]
    },
    {
      id: 'smith-machine-hip-thrust',
      name: 'Smith Machine Hip Thrust',
      muscle: 'glutes',
      secondary: ['hamstrings'],
      equipment: 'smith machine',
      level: 'beginner',
      type: 'strength',
      met: 4.5,
      instructions: [
        'Sit against a bench under the Smith bar with the bar over your hips.',
        'Unhook the bar and plant your feet.',
        'Drive your hips up to full extension.',
        'Lower back down.'
      ],
      tips: [
        'Use a pad to protect your hips.'
      ]
    },
    {
      id: 'ez-bar-upright-row',
      name: 'EZ-Bar Upright Row',
      muscle: 'shoulders',
      secondary: ['traps'],
      equipment: 'ez bar',
      level: 'intermediate',
      type: 'strength',
      met: 4,
      instructions: [
        'Hold an EZ bar in front of your thighs with an overhand grip.',
        'Pull the bar up toward your chest, leading with your elbows.',
        'Stop at lower chest height.',
        'Lower slowly.'
      ],
      tips: [
        'The angled grip is gentler on the wrists.'
      ]
    },
    {
      id: 'ez-bar-reverse-curl',
      name: 'EZ-Bar Reverse Curl',
      muscle: 'forearms',
      secondary: ['biceps'],
      equipment: 'ez bar',
      level: 'beginner',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Hold an EZ bar with an overhand grip.',
        'Curl it up toward your shoulders.',
        'Pause at the top.',
        'Lower slowly.'
      ],
      tips: [
        'Keep your wrists neutral.'
      ]
    },
    {
      id: 'medicine-ball-overhead-throw',
      name: 'Medicine Ball Overhead Throw',
      muscle: 'full body',
      secondary: ['shoulders', 'abs', 'glutes'],
      equipment: 'medicine ball',
      level: 'intermediate',
      type: 'plyometric',
      met: 7,
      instructions: [
        'Hold a medicine ball at your chest with feet shoulder width.',
        'Dip into a quarter squat while bringing the ball overhead.',
        'Extend explosively and throw the ball backward over your head.',
        'Retrieve it and repeat.'
      ],
      tips: [
        'Use an open area with nobody behind you.'
      ]
    },
    {
      id: 'medicine-ball-v-up',
      name: 'Medicine Ball V-Up',
      muscle: 'abs',
      secondary: ['hip flexors'],
      equipment: 'medicine ball',
      level: 'advanced',
      type: 'strength',
      met: 4,
      instructions: [
        'Lie flat holding a medicine ball overhead.',
        'Lift your arms and legs together, passing the ball to your feet.',
        'Lower down with the ball between your feet.',
        'Pass it back to your hands on the next rep.'
      ],
      tips: [
        'Move with control to protect your lower back.'
      ]
    },
    {
      id: 'glute-ham-raise',
      name: 'Glute-Ham Raise',
      muscle: 'hamstrings',
      secondary: ['glutes', 'calves'],
      equipment: 'machine',
      level: 'advanced',
      type: 'strength',
      met: 5,
      instructions: [
        'Set yourself in a glute-ham developer with feet locked and knees on the pad.',
        'Start with your torso upright.',
        'Lower your body forward until it is parallel to the floor.',
        'Curl yourself back up using your hamstrings.'
      ],
      tips: [
        'Use your hands to push off the floor if needed at first.'
      ]
    },
    {
      id: 'cable-hip-abduction',
      name: 'Cable Hip Abduction',
      muscle: 'abductors',
      secondary: ['glutes'],
      equipment: 'cable',
      level: 'beginner',
      type: 'strength',
      met: 3,
      instructions: [
        'Attach an ankle strap to a low pulley and stand side-on to it.',
        'Strap the outside ankle.',
        'Lift the leg out to the side.',
        'Lower slowly and repeat.'
      ],
      tips: [
        'Keep your torso upright.'
      ]
    },
    {
      id: 'copenhagen-plank',
      name: 'Copenhagen Plank',
      muscle: 'adductors',
      secondary: ['obliques', 'abs'],
      equipment: 'bench',
      level: 'advanced',
      type: 'strength',
      met: 3.5,
      instructions: [
        'Lie on your side and place your top leg on a bench.',
        'Prop up on your forearm and lift your hips so the bottom leg hangs.',
        'Hold with your body in a straight line.',
        'Switch sides.'
      ],
      tips: [
        'Rest your knee rather than ankle on the bench to make it easier.'
      ]
    }
  ];

  var exerciseIndex = null;

  FF.data.exerciseById = function (id) {
    if (!exerciseIndex) {
      exerciseIndex = new Map();
      FF.data.exercises.forEach(function (ex) {
        exerciseIndex.set(ex.id, ex);
      });
    }
    return exerciseIndex.get(id) || null;
  };
})();
