/* FitFuel training programs — FF.data.programs, FF.data.programById */
(function () {
  'use strict';
  window.FF = window.FF || {};
  FF.data = FF.data || {};

  FF.data.programs = [
    {
      id: 'beginner-full-body-3x',
      name: 'Beginner Full Body 3x',
      level: 'beginner',
      goal: 'general',
      daysPerWeek: 3,
      weeks: 8,
      description: 'A simple, balanced plan for people new to lifting. Three full-body sessions per week teach the main movement patterns, build a base of strength and leave plenty of time to recover. Add a little weight whenever you complete every set with good form.',
      equipment: ['dumbbell', 'machine', 'cable', 'bodyweight'],
      days: [
        {
          name: 'Day A',
          focus: 'Full body - squat and press',
          exercises: [
            {
              exerciseId: 'goblet-squat',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'dumbbell-bench-press',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'lat-pulldown',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'dumbbell-romanian-deadlift',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-dumbbell-shoulder-press',
              sets: 2,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'plank',
              sets: 3,
              reps: '30s',
              rest: 45
            }
          ]
        },
        {
          name: 'Day B',
          focus: 'Full body - hinge and pull',
          exercises: [
            {
              exerciseId: 'leg-press',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-cable-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'incline-push-up',
              sets: 3,
              reps: '8-15',
              rest: 60
            },
            {
              exerciseId: 'glute-bridge',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'lateral-raise',
              sets: 2,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'dead-bug',
              sets: 3,
              reps: '10',
              rest: 45
            }
          ]
        },
        {
          name: 'Day C',
          focus: 'Full body - lunge and carry',
          exercises: [
            {
              exerciseId: 'reverse-lunge',
              sets: 3,
              reps: '10',
              rest: 90
            },
            {
              exerciseId: 'machine-chest-press',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'one-arm-dumbbell-row',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'leg-curl',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'dumbbell-curl',
              sets: 2,
              reps: '10-12',
              rest: 45
            },
            {
              exerciseId: 'farmers-walk',
              sets: 3,
              reps: '30s',
              rest: 60
            }
          ]
        }
      ]
    },
    {
      id: 'push-pull-legs-6',
      name: 'Push Pull Legs (6-Day)',
      level: 'intermediate',
      goal: 'muscle',
      daysPerWeek: 6,
      weeks: 12,
      description: 'A classic high-frequency hypertrophy split. Each muscle group is trained twice per week with a heavier and a lighter variation. Best for lifters with at least six months of consistent training who can recover from frequent sessions.',
      equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'pull-up bar'],
      days: [
        {
          name: 'Push 1',
          focus: 'Chest, shoulders, triceps - heavy',
          exercises: [
            {
              exerciseId: 'barbell-bench-press',
              sets: 4,
              reps: '5-8',
              rest: 150
            },
            {
              exerciseId: 'overhead-press',
              sets: 3,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'incline-dumbbell-press',
              sets: 3,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 'lateral-raise',
              sets: 4,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'triceps-pushdown',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'overhead-triceps-extension',
              sets: 3,
              reps: '10-12',
              rest: 60
            }
          ]
        },
        {
          name: 'Pull 1',
          focus: 'Back and biceps - heavy',
          exercises: [
            {
              exerciseId: 'barbell-deadlift',
              sets: 3,
              reps: '4-6',
              rest: 180
            },
            {
              exerciseId: 'pull-up',
              sets: 4,
              reps: '6-10',
              rest: 120
            },
            {
              exerciseId: 'bent-over-barbell-row',
              sets: 3,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'face-pull',
              sets: 3,
              reps: '15',
              rest: 60
            },
            {
              exerciseId: 'barbell-curl',
              sets: 3,
              reps: '8-10',
              rest: 60
            },
            {
              exerciseId: 'hammer-curl',
              sets: 3,
              reps: '10-12',
              rest: 60
            }
          ]
        },
        {
          name: 'Legs 1',
          focus: 'Quads focus - heavy',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 4,
              reps: '5-8',
              rest: 180
            },
            {
              exerciseId: 'romanian-deadlift',
              sets: 3,
              reps: '8-10',
              rest: 120
            },
            {
              exerciseId: 'leg-press',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'leg-extension',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'standing-calf-raise',
              sets: 4,
              reps: '10-15',
              rest: 60
            },
            {
              exerciseId: 'hanging-knee-raise',
              sets: 3,
              reps: '12',
              rest: 60
            }
          ]
        },
        {
          name: 'Push 2',
          focus: 'Chest, shoulders, triceps - volume',
          exercises: [
            {
              exerciseId: 'incline-barbell-bench-press',
              sets: 4,
              reps: '8-10',
              rest: 120
            },
            {
              exerciseId: 'seated-dumbbell-shoulder-press',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'cable-crossover',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'cable-lateral-raise',
              sets: 3,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'skull-crusher',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'triceps-dip',
              sets: 3,
              reps: '8-12',
              rest: 90
            }
          ]
        },
        {
          name: 'Pull 2',
          focus: 'Back and biceps - volume',
          exercises: [
            {
              exerciseId: 'lat-pulldown',
              sets: 4,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'chest-supported-dumbbell-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-cable-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'reverse-pec-deck',
              sets: 3,
              reps: '15',
              rest: 60
            },
            {
              exerciseId: 'incline-dumbbell-curl',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'cable-curl',
              sets: 3,
              reps: '12-15',
              rest: 45
            }
          ]
        },
        {
          name: 'Legs 2',
          focus: 'Hamstrings and glutes - volume',
          exercises: [
            {
              exerciseId: 'hip-thrust',
              sets: 4,
              reps: '8-12',
              rest: 120
            },
            {
              exerciseId: 'bulgarian-split-squat',
              sets: 3,
              reps: '10',
              rest: 90
            },
            {
              exerciseId: 'leg-curl',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'hack-squat',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-calf-raise',
              sets: 4,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'cable-crunch',
              sets: 3,
              reps: '12-15',
              rest: 60
            }
          ]
        }
      ]
    },
    {
      id: 'upper-lower-4',
      name: 'Upper / Lower (4-Day)',
      level: 'intermediate',
      goal: 'muscle',
      daysPerWeek: 4,
      weeks: 10,
      description: 'Train the upper body and lower body twice a week, alternating a strength-focused day with a hypertrophy-focused day. A flexible split that fits busy schedules and balances strength with muscle growth.',
      equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'pull-up bar'],
      days: [
        {
          name: 'Upper Strength',
          focus: 'Heavy compound pressing and pulling',
          exercises: [
            {
              exerciseId: 'barbell-bench-press',
              sets: 4,
              reps: '4-6',
              rest: 180
            },
            {
              exerciseId: 'bent-over-barbell-row',
              sets: 4,
              reps: '5-6',
              rest: 150
            },
            {
              exerciseId: 'overhead-press',
              sets: 3,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'pull-up',
              sets: 3,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'close-grip-bench-press',
              sets: 2,
              reps: '8',
              rest: 90
            },
            {
              exerciseId: 'barbell-curl',
              sets: 2,
              reps: '8-10',
              rest: 60
            }
          ]
        },
        {
          name: 'Lower Strength',
          focus: 'Heavy squats and hinges',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 4,
              reps: '4-6',
              rest: 180
            },
            {
              exerciseId: 'romanian-deadlift',
              sets: 3,
              reps: '6-8',
              rest: 150
            },
            {
              exerciseId: 'walking-lunge',
              sets: 3,
              reps: '10',
              rest: 90
            },
            {
              exerciseId: 'leg-curl',
              sets: 3,
              reps: '8-10',
              rest: 60
            },
            {
              exerciseId: 'standing-calf-raise',
              sets: 4,
              reps: '8-12',
              rest: 60
            },
            {
              exerciseId: 'plank',
              sets: 3,
              reps: '45s',
              rest: 45
            }
          ]
        },
        {
          name: 'Upper Hypertrophy',
          focus: 'Moderate weight, higher reps',
          exercises: [
            {
              exerciseId: 'incline-dumbbell-press',
              sets: 4,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'lat-pulldown',
              sets: 4,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-cable-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'lateral-raise',
              sets: 4,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'rope-pushdown',
              sets: 3,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'hammer-curl',
              sets: 3,
              reps: '12',
              rest: 45
            }
          ]
        },
        {
          name: 'Lower Hypertrophy',
          focus: 'Machines and unilateral work',
          exercises: [
            {
              exerciseId: 'leg-press',
              sets: 4,
              reps: '10-15',
              rest: 90
            },
            {
              exerciseId: 'hip-thrust',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'bulgarian-split-squat',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'leg-extension',
              sets: 3,
              reps: '15',
              rest: 60
            },
            {
              exerciseId: 'seated-leg-curl',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'seated-calf-raise',
              sets: 3,
              reps: '15',
              rest: 45
            }
          ]
        }
      ]
    },
    {
      id: 'strength-5x5',
      name: 'Classic 5x5 Strength',
      level: 'beginner',
      goal: 'strength',
      daysPerWeek: 3,
      weeks: 12,
      description: 'Built around a few heavy barbell lifts done for five sets of five. Alternate workouts A and B, adding a small amount of weight to each lift every session. Simple, proven and focused on getting stronger fast.',
      equipment: ['barbell', 'pull-up bar'],
      days: [
        {
          name: 'Workout A',
          focus: 'Squat, bench, row',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'barbell-bench-press',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'bent-over-barbell-row',
              sets: 5,
              reps: '5',
              rest: 150
            },
            {
              exerciseId: 'plank',
              sets: 3,
              reps: '45s',
              rest: 60
            }
          ]
        },
        {
          name: 'Workout B',
          focus: 'Squat, press, deadlift',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'overhead-press',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'barbell-deadlift',
              sets: 1,
              reps: '5',
              rest: 240
            },
            {
              exerciseId: 'chin-up',
              sets: 3,
              reps: '5-8',
              rest: 120
            }
          ]
        },
        {
          name: 'Workout A (repeat)',
          focus: 'Squat, bench, row',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'barbell-bench-press',
              sets: 5,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'bent-over-barbell-row',
              sets: 5,
              reps: '5',
              rest: 150
            },
            {
              exerciseId: 'hanging-knee-raise',
              sets: 3,
              reps: '10',
              rest: 60
            }
          ]
        }
      ]
    },
    {
      id: 'home-bodyweight',
      name: 'Home Bodyweight Basics',
      level: 'beginner',
      goal: 'general',
      daysPerWeek: 3,
      weeks: 6,
      description: 'No equipment, no problem. This program uses only your body weight and a little floor space. Progress by adding reps, slowing down the lowering phase or moving to harder variations.',
      equipment: ['bodyweight', 'none'],
      days: [
        {
          name: 'Day 1',
          focus: 'Push and legs',
          exercises: [
            {
              exerciseId: 'bodyweight-squat',
              sets: 3,
              reps: '15-20',
              rest: 60
            },
            {
              exerciseId: 'push-up',
              sets: 3,
              reps: '8-15',
              rest: 60
            },
            {
              exerciseId: 'reverse-lunge',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'pike-push-up',
              sets: 3,
              reps: '6-10',
              rest: 60
            },
            {
              exerciseId: 'glute-bridge',
              sets: 3,
              reps: '15',
              rest: 45
            },
            {
              exerciseId: 'plank',
              sets: 3,
              reps: '30-45s',
              rest: 45
            }
          ]
        },
        {
          name: 'Day 2',
          focus: 'Conditioning and core',
          exercises: [
            {
              exerciseId: 'jumping-jack',
              sets: 3,
              reps: '45s',
              rest: 30
            },
            {
              exerciseId: 'mountain-climber',
              sets: 3,
              reps: '30s',
              rest: 30
            },
            {
              exerciseId: 'bodyweight-squat',
              sets: 3,
              reps: '20',
              rest: 45
            },
            {
              exerciseId: 'burpee',
              sets: 3,
              reps: '8-10',
              rest: 60
            },
            {
              exerciseId: 'bicycle-crunch',
              sets: 3,
              reps: '20',
              rest: 30
            },
            {
              exerciseId: 'side-plank',
              sets: 2,
              reps: '30s',
              rest: 30
            }
          ]
        },
        {
          name: 'Day 3',
          focus: 'Pull, legs and posture',
          exercises: [
            {
              exerciseId: 'inverted-row',
              sets: 3,
              reps: '8-12',
              rest: 60
            },
            {
              exerciseId: 'split-squat',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'superman',
              sets: 3,
              reps: '12',
              rest: 45
            },
            {
              exerciseId: 'single-leg-glute-bridge',
              sets: 3,
              reps: '10',
              rest: 45
            },
            {
              exerciseId: 'bench-dip',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'dead-bug',
              sets: 3,
              reps: '10',
              rest: 30
            }
          ]
        }
      ]
    },
    {
      id: 'dumbbell-only',
      name: 'Dumbbell Only Builder',
      level: 'intermediate',
      goal: 'muscle',
      daysPerWeek: 4,
      weeks: 8,
      description: 'A complete muscle-building plan that needs nothing more than a pair of adjustable dumbbells and a bench. Ideal for home gyms or crowded commercial gyms.',
      equipment: ['dumbbell', 'bench'],
      days: [
        {
          name: 'Upper A',
          focus: 'Chest and back',
          exercises: [
            {
              exerciseId: 'dumbbell-bench-press',
              sets: 4,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'one-arm-dumbbell-row',
              sets: 4,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'incline-dumbbell-fly',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'dumbbell-pullover',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'hammer-curl',
              sets: 3,
              reps: '10-12',
              rest: 45
            },
            {
              exerciseId: 'dumbbell-skull-crusher',
              sets: 3,
              reps: '10-12',
              rest: 45
            }
          ]
        },
        {
          name: 'Lower A',
          focus: 'Quads and glutes',
          exercises: [
            {
              exerciseId: 'goblet-squat',
              sets: 4,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'bulgarian-split-squat',
              sets: 3,
              reps: '10',
              rest: 90
            },
            {
              exerciseId: 'dumbbell-hip-thrust',
              sets: 3,
              reps: '12',
              rest: 60
            },
            {
              exerciseId: 'step-up',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'dumbbell-calf-raise',
              sets: 3,
              reps: '12-15',
              rest: 45
            }
          ]
        },
        {
          name: 'Upper B',
          focus: 'Shoulders and arms',
          exercises: [
            {
              exerciseId: 'standing-dumbbell-press',
              sets: 4,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 'chest-supported-dumbbell-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'lateral-raise',
              sets: 4,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'rear-delt-fly',
              sets: 3,
              reps: '15',
              rest: 45
            },
            {
              exerciseId: 'incline-dumbbell-curl',
              sets: 3,
              reps: '10-12',
              rest: 45
            },
            {
              exerciseId: 'overhead-triceps-extension',
              sets: 3,
              reps: '10-12',
              rest: 45
            }
          ]
        },
        {
          name: 'Lower B',
          focus: 'Hamstrings and core',
          exercises: [
            {
              exerciseId: 'dumbbell-romanian-deadlift',
              sets: 4,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'walking-lunge',
              sets: 3,
              reps: '12',
              rest: 90
            },
            {
              exerciseId: 'single-leg-romanian-deadlift',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'sumo-squat',
              sets: 3,
              reps: '12',
              rest: 60
            },
            {
              exerciseId: 'renegade-row',
              sets: 3,
              reps: '8',
              rest: 60
            },
            {
              exerciseId: 'russian-twist',
              sets: 3,
              reps: '20',
              rest: 45
            }
          ]
        }
      ]
    },
    {
      id: 'fat-loss-hiit',
      name: 'Fat Loss HIIT Circuits',
      level: 'intermediate',
      goal: 'fat_loss',
      daysPerWeek: 4,
      weeks: 6,
      description: 'Short, intense circuits that combine strength moves with bursts of cardio to burn calories and build conditioning. Move quickly between exercises and rest at the end of each round. Pair with a modest calorie deficit for best results.',
      equipment: ['dumbbell', 'kettlebell', 'bodyweight', 'jump rope'],
      days: [
        {
          name: 'Circuit 1',
          focus: 'Full-body metabolic',
          exercises: [
            {
              exerciseId: 'kettlebell-swing',
              sets: 4,
              reps: '15',
              rest: 20
            },
            {
              exerciseId: 'burpee',
              sets: 4,
              reps: '10',
              rest: 20
            },
            {
              exerciseId: 'goblet-squat',
              sets: 4,
              reps: '12',
              rest: 20
            },
            {
              exerciseId: 'mountain-climber',
              sets: 4,
              reps: '30s',
              rest: 20
            },
            {
              exerciseId: 'push-up',
              sets: 4,
              reps: '10',
              rest: 60
            }
          ]
        },
        {
          name: 'Circuit 2',
          focus: 'Lower body and cardio',
          exercises: [
            {
              exerciseId: 'jump-squat',
              sets: 4,
              reps: '12',
              rest: 20
            },
            {
              exerciseId: 'walking-lunge',
              sets: 4,
              reps: '12',
              rest: 20
            },
            {
              exerciseId: 'jump-rope',
              sets: 4,
              reps: '60s',
              rest: 20
            },
            {
              exerciseId: 'skaters',
              sets: 4,
              reps: '20',
              rest: 20
            },
            {
              exerciseId: 'glute-bridge',
              sets: 4,
              reps: '15',
              rest: 60
            }
          ]
        },
        {
          name: 'Circuit 3',
          focus: 'Upper body and core',
          exercises: [
            {
              exerciseId: 'dumbbell-thruster',
              sets: 4,
              reps: '12',
              rest: 20
            },
            {
              exerciseId: 'renegade-row',
              sets: 4,
              reps: '8',
              rest: 20
            },
            {
              exerciseId: 'plank-jack',
              sets: 4,
              reps: '30s',
              rest: 20
            },
            {
              exerciseId: 'high-knees',
              sets: 4,
              reps: '30s',
              rest: 20
            },
            {
              exerciseId: 'bicycle-crunch',
              sets: 4,
              reps: '20',
              rest: 60
            }
          ]
        },
        {
          name: 'Intervals',
          focus: 'Steady cardio with sprints',
          exercises: [
            {
              exerciseId: 'jumping-jack',
              sets: 1,
              reps: '3 min',
              rest: 30
            },
            {
              exerciseId: 'running-intervals',
              sets: 8,
              reps: '30s',
              rest: 60
            },
            {
              exerciseId: 'squat-thrust',
              sets: 3,
              reps: '10',
              rest: 30
            },
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '10 min',
              rest: 0
            }
          ]
        }
      ]
    },
    {
      id: 'glute-focus',
      name: 'Glute Focus',
      level: 'intermediate',
      goal: 'muscle',
      daysPerWeek: 3,
      weeks: 8,
      description: 'Prioritizes the glutes with heavy hip extension, unilateral work and targeted accessory exercises, while still training the rest of the body. Use a full range of motion and squeeze at the top of every rep.',
      equipment: ['barbell', 'dumbbell', 'cable', 'band', 'machine'],
      days: [
        {
          name: 'Glutes and Hamstrings',
          focus: 'Hip extension strength',
          exercises: [
            {
              exerciseId: 'hip-thrust',
              sets: 4,
              reps: '8-10',
              rest: 120
            },
            {
              exerciseId: 'romanian-deadlift',
              sets: 3,
              reps: '8-10',
              rest: 120
            },
            {
              exerciseId: 'cable-pull-through',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'single-leg-glute-bridge',
              sets: 3,
              reps: '12',
              rest: 45
            },
            {
              exerciseId: 'banded-lateral-walk',
              sets: 3,
              reps: '15 steps',
              rest: 45
            }
          ]
        },
        {
          name: 'Glutes and Quads',
          focus: 'Squats and lunges',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 4,
              reps: '6-8',
              rest: 150
            },
            {
              exerciseId: 'bulgarian-split-squat',
              sets: 3,
              reps: '10',
              rest: 90
            },
            {
              exerciseId: 'step-up',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'glute-kickback',
              sets: 3,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'hip-abduction-machine',
              sets: 3,
              reps: '15-20',
              rest: 45
            }
          ]
        },
        {
          name: 'Glutes and Upper Body',
          focus: 'Pump work plus upper body',
          exercises: [
            {
              exerciseId: 'dumbbell-hip-thrust',
              sets: 3,
              reps: '15',
              rest: 60
            },
            {
              exerciseId: 'curtsy-lunge',
              sets: 3,
              reps: '12',
              rest: 60
            },
            {
              exerciseId: 'frog-pump',
              sets: 3,
              reps: '20',
              rest: 45
            },
            {
              exerciseId: 'lat-pulldown',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'dumbbell-bench-press',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'fire-hydrant',
              sets: 2,
              reps: '15',
              rest: 30
            }
          ]
        }
      ]
    },
    {
      id: 'couch-to-5k',
      name: 'Couch to 5K',
      level: 'beginner',
      goal: 'endurance',
      daysPerWeek: 3,
      weeks: 9,
      description: 'Takes you from walking to running 5 kilometers in nine weeks. Each session alternates jogging and walking, with the running portions growing gradually. Repeat any week that feels too hard; consistency matters more than speed.',
      equipment: ['none'],
      days: [
        {
          name: 'Run 1',
          focus: 'Jog/walk intervals',
          exercises: [
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'jog-walk-intervals',
              sets: 8,
              reps: '60s jog / 90s walk',
              rest: 0
            },
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'standing-quad-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'calf-stretch-wall',
              sets: 1,
              reps: '30s',
              rest: 0
            }
          ]
        },
        {
          name: 'Run 2',
          focus: 'Jog/walk intervals',
          exercises: [
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'jog-walk-intervals',
              sets: 6,
              reps: '90s jog / 2 min walk',
              rest: 0
            },
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'standing-hamstring-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'kneeling-hip-flexor-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            }
          ]
        },
        {
          name: 'Run 3',
          focus: 'Longer easy effort',
          exercises: [
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'running-easy',
              sets: 1,
              reps: '10-20 min',
              rest: 0
            },
            {
              exerciseId: 'brisk-walk',
              sets: 1,
              reps: '5 min',
              rest: 0
            },
            {
              exerciseId: 'figure-four-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'calf-stretch-wall',
              sets: 1,
              reps: '30s',
              rest: 0
            }
          ]
        }
      ]
    },
    {
      id: 'mobility-flow',
      name: 'Daily Mobility Flow',
      level: 'beginner',
      goal: 'mobility',
      daysPerWeek: 5,
      weeks: 4,
      description: 'Short daily routines to loosen stiff hips, shoulders and spine. Great on rest days, as a warm-up, or for anyone who sits for long periods. Move slowly, breathe deeply and never force a stretch.',
      equipment: ['none', 'foam roller', 'band'],
      days: [
        {
          name: 'Hips',
          focus: 'Hip mobility',
          exercises: [
            {
              exerciseId: 'hip-circles',
              sets: 2,
              reps: '10 each way',
              rest: 0
            },
            {
              exerciseId: 'worlds-greatest-stretch',
              sets: 2,
              reps: '5 per side',
              rest: 0
            },
            {
              exerciseId: 'hip-90-90',
              sets: 2,
              reps: '8',
              rest: 0
            },
            {
              exerciseId: 'pigeon-pose',
              sets: 2,
              reps: '45s',
              rest: 0
            },
            {
              exerciseId: 'couch-stretch',
              sets: 2,
              reps: '60s',
              rest: 0
            },
            {
              exerciseId: 'deep-squat-hold',
              sets: 2,
              reps: '45s',
              rest: 0
            }
          ]
        },
        {
          name: 'Spine',
          focus: 'Spinal mobility',
          exercises: [
            {
              exerciseId: 'cat-cow',
              sets: 2,
              reps: '10',
              rest: 0
            },
            {
              exerciseId: 'thread-the-needle',
              sets: 2,
              reps: '8 per side',
              rest: 0
            },
            {
              exerciseId: 'thoracic-extension-foam-roller',
              sets: 2,
              reps: '60s',
              rest: 0
            },
            {
              exerciseId: 'supine-spinal-twist',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'childs-pose',
              sets: 1,
              reps: '60s',
              rest: 0
            }
          ]
        },
        {
          name: 'Shoulders',
          focus: 'Shoulder mobility',
          exercises: [
            {
              exerciseId: 'arm-circles',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'shoulder-dislocates',
              sets: 2,
              reps: '10',
              rest: 0
            },
            {
              exerciseId: 'wall-slide',
              sets: 2,
              reps: '10',
              rest: 0
            },
            {
              exerciseId: 'doorway-chest-stretch',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'sleeper-stretch',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'cross-body-shoulder-stretch',
              sets: 2,
              reps: '30s',
              rest: 0
            }
          ]
        },
        {
          name: 'Legs',
          focus: 'Lower-body flexibility',
          exercises: [
            {
              exerciseId: 'leg-swings',
              sets: 2,
              reps: '10 each way',
              rest: 0
            },
            {
              exerciseId: 'ankle-mobility-drill',
              sets: 2,
              reps: '10',
              rest: 0
            },
            {
              exerciseId: 'lying-hamstring-stretch',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'standing-quad-stretch',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'butterfly-stretch',
              sets: 2,
              reps: '45s',
              rest: 0
            },
            {
              exerciseId: 'foam-roll-calves',
              sets: 1,
              reps: '60s',
              rest: 0
            }
          ]
        },
        {
          name: 'Full Flow',
          focus: 'Head-to-toe routine',
          exercises: [
            {
              exerciseId: 'sun-salutation',
              sets: 3,
              reps: '1 flow',
              rest: 0
            },
            {
              exerciseId: 'downward-dog',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'cobra-stretch',
              sets: 2,
              reps: '20s',
              rest: 0
            },
            {
              exerciseId: 'lizard-pose',
              sets: 2,
              reps: '30s',
              rest: 0
            },
            {
              exerciseId: 'happy-baby',
              sets: 1,
              reps: '45s',
              rest: 0
            },
            {
              exerciseId: 'neck-side-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            }
          ]
        }
      ]
    },
    {
      id: 'bro-split-5',
      name: 'Classic Bodybuilding Split',
      level: 'intermediate',
      goal: 'muscle',
      daysPerWeek: 5,
      weeks: 10,
      description: 'The traditional bodybuilding approach: one major muscle group per day, trained with lots of volume and variety. Each muscle gets a full week to recover. Works well for lifters who enjoy longer, focused sessions.',
      equipment: ['barbell', 'dumbbell', 'cable', 'machine', 'ez bar'],
      days: [
        {
          name: 'Chest',
          focus: 'Chest',
          exercises: [
            {
              exerciseId: 'barbell-bench-press',
              sets: 4,
              reps: '6-10',
              rest: 120
            },
            {
              exerciseId: 'incline-dumbbell-press',
              sets: 4,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'decline-barbell-bench-press',
              sets: 3,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 'pec-deck-fly',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'cable-crossover',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'chest-dip',
              sets: 3,
              reps: '8-12',
              rest: 90
            }
          ]
        },
        {
          name: 'Back',
          focus: 'Back',
          exercises: [
            {
              exerciseId: 'barbell-deadlift',
              sets: 3,
              reps: '5',
              rest: 180
            },
            {
              exerciseId: 'pull-up',
              sets: 4,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 't-bar-row',
              sets: 4,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 'close-grip-lat-pulldown',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'straight-arm-pulldown',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'back-extension',
              sets: 3,
              reps: '12-15',
              rest: 60
            }
          ]
        },
        {
          name: 'Shoulders',
          focus: 'Shoulders and traps',
          exercises: [
            {
              exerciseId: 'overhead-press',
              sets: 4,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'arnold-press',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'lateral-raise',
              sets: 4,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'reverse-pec-deck',
              sets: 3,
              reps: '15',
              rest: 45
            },
            {
              exerciseId: 'upright-row',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'barbell-shrug',
              sets: 4,
              reps: '10-12',
              rest: 60
            }
          ]
        },
        {
          name: 'Legs',
          focus: 'Quads, hamstrings, calves',
          exercises: [
            {
              exerciseId: 'barbell-back-squat',
              sets: 4,
              reps: '6-10',
              rest: 180
            },
            {
              exerciseId: 'leg-press',
              sets: 4,
              reps: '10-12',
              rest: 120
            },
            {
              exerciseId: 'romanian-deadlift',
              sets: 3,
              reps: '8-10',
              rest: 120
            },
            {
              exerciseId: 'leg-extension',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'leg-curl',
              sets: 3,
              reps: '12-15',
              rest: 60
            },
            {
              exerciseId: 'standing-calf-raise',
              sets: 5,
              reps: '10-15',
              rest: 45
            }
          ]
        },
        {
          name: 'Arms',
          focus: 'Biceps, triceps, forearms',
          exercises: [
            {
              exerciseId: 'ez-bar-curl',
              sets: 4,
              reps: '8-10',
              rest: 60
            },
            {
              exerciseId: 'close-grip-bench-press',
              sets: 4,
              reps: '8-10',
              rest: 90
            },
            {
              exerciseId: 'preacher-curl',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'skull-crusher',
              sets: 3,
              reps: '10-12',
              rest: 60
            },
            {
              exerciseId: 'hammer-curl',
              sets: 3,
              reps: '12',
              rest: 45
            },
            {
              exerciseId: 'rope-pushdown',
              sets: 3,
              reps: '12-15',
              rest: 45
            },
            {
              exerciseId: 'wrist-curl',
              sets: 3,
              reps: '15-20',
              rest: 30
            }
          ]
        }
      ]
    },
    {
      id: 'kettlebell-conditioning',
      name: 'Kettlebell Strength & Conditioning',
      level: 'intermediate',
      goal: 'fat_loss',
      daysPerWeek: 3,
      weeks: 8,
      description: 'One or two kettlebells are all you need for this blend of ballistic power, grinding strength and conditioning. Learn a crisp hip hinge first; the swing is the foundation of almost everything here.',
      equipment: ['kettlebell'],
      days: [
        {
          name: 'Power',
          focus: 'Ballistics and hinge',
          exercises: [
            {
              exerciseId: 'kettlebell-deadlift',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-swing',
              sets: 5,
              reps: '15',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-clean-and-press',
              sets: 4,
              reps: '6 per side',
              rest: 90
            },
            {
              exerciseId: 'kettlebell-goblet-squat',
              sets: 3,
              reps: '12',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-halo',
              sets: 2,
              reps: '8 each way',
              rest: 30
            }
          ]
        },
        {
          name: 'Strength',
          focus: 'Grinds and carries',
          exercises: [
            {
              exerciseId: 'turkish-get-up',
              sets: 3,
              reps: '2 per side',
              rest: 90
            },
            {
              exerciseId: 'kettlebell-press',
              sets: 4,
              reps: '6-8',
              rest: 90
            },
            {
              exerciseId: 'kettlebell-row',
              sets: 4,
              reps: '10 per side',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-goblet-reverse-lunge',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-front-rack-carry',
              sets: 3,
              reps: '40s',
              rest: 60
            }
          ]
        },
        {
          name: 'Conditioning',
          focus: 'Swings, snatches and core',
          exercises: [
            {
              exerciseId: 'kettlebell-swing',
              sets: 10,
              reps: '20s on / 40s off',
              rest: 40
            },
            {
              exerciseId: 'kettlebell-snatch',
              sets: 4,
              reps: '8 per side',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-high-pull',
              sets: 3,
              reps: '10 per side',
              rest: 60
            },
            {
              exerciseId: 'kettlebell-figure-eight',
              sets: 3,
              reps: '10',
              rest: 45
            },
            {
              exerciseId: 'kettlebell-windmill',
              sets: 2,
              reps: '5 per side',
              rest: 60
            }
          ]
        }
      ]
    },
    {
      id: 'athletic-power',
      name: 'Athletic Power & Plyometrics',
      level: 'advanced',
      goal: 'strength',
      daysPerWeek: 3,
      weeks: 6,
      description: 'Develop explosive power for sport by pairing jumps and throws with heavy compound lifts. Perform plyometrics fresh, at the start of each session, with full rest between sets. Quality of each rep matters more than volume.',
      equipment: ['barbell', 'box', 'medicine ball', 'bodyweight'],
      days: [
        {
          name: 'Lower Power',
          focus: 'Jumps and squats',
          exercises: [
            {
              exerciseId: 'box-jump',
              sets: 4,
              reps: '5',
              rest: 90
            },
            {
              exerciseId: 'broad-jump',
              sets: 3,
              reps: '5',
              rest: 90
            },
            {
              exerciseId: 'power-clean',
              sets: 5,
              reps: '3',
              rest: 150
            },
            {
              exerciseId: 'front-squat',
              sets: 4,
              reps: '4-6',
              rest: 180
            },
            {
              exerciseId: 'nordic-hamstring-curl',
              sets: 3,
              reps: '5',
              rest: 90
            }
          ]
        },
        {
          name: 'Upper Power',
          focus: 'Throws and presses',
          exercises: [
            {
              exerciseId: 'medicine-ball-chest-pass',
              sets: 4,
              reps: '8',
              rest: 60
            },
            {
              exerciseId: 'plyo-push-up',
              sets: 3,
              reps: '6',
              rest: 90
            },
            {
              exerciseId: 'push-press',
              sets: 5,
              reps: '3-5',
              rest: 150
            },
            {
              exerciseId: 'pull-up',
              sets: 4,
              reps: '6-8',
              rest: 120
            },
            {
              exerciseId: 'medicine-ball-rotational-throw',
              sets: 3,
              reps: '8 per side',
              rest: 60
            }
          ]
        },
        {
          name: 'Total Body',
          focus: 'Reactive strength',
          exercises: [
            {
              exerciseId: 'depth-jump',
              sets: 4,
              reps: '4',
              rest: 120
            },
            {
              exerciseId: 'lateral-bound',
              sets: 3,
              reps: '6 per side',
              rest: 90
            },
            {
              exerciseId: 'trap-bar-deadlift',
              sets: 4,
              reps: '3-5',
              rest: 180
            },
            {
              exerciseId: 'medicine-ball-slam',
              sets: 4,
              reps: '8',
              rest: 60
            },
            {
              exerciseId: 'sled-push',
              sets: 4,
              reps: '20 m',
              rest: 90
            }
          ]
        }
      ]
    },
    {
      id: 'half-marathon-base',
      name: 'Endurance Base Builder',
      level: 'intermediate',
      goal: 'endurance',
      daysPerWeek: 4,
      weeks: 10,
      description: 'Builds an aerobic engine with a mix of easy runs, tempo work, intervals and a weekly long run, plus a short strength session to keep you resilient. A solid foundation for a 10K or half marathon.',
      equipment: ['none', 'bodyweight'],
      days: [
        {
          name: 'Easy Run + Core',
          focus: 'Aerobic base',
          exercises: [
            {
              exerciseId: 'running-easy',
              sets: 1,
              reps: '30-40 min',
              rest: 0
            },
            {
              exerciseId: 'plank',
              sets: 3,
              reps: '45s',
              rest: 30
            },
            {
              exerciseId: 'side-plank',
              sets: 2,
              reps: '30s',
              rest: 30
            },
            {
              exerciseId: 'bird-dog',
              sets: 2,
              reps: '10',
              rest: 30
            }
          ]
        },
        {
          name: 'Tempo',
          focus: 'Threshold pace',
          exercises: [
            {
              exerciseId: 'leg-swings',
              sets: 1,
              reps: '10 each way',
              rest: 0
            },
            {
              exerciseId: 'running-tempo',
              sets: 1,
              reps: '20-30 min',
              rest: 0
            },
            {
              exerciseId: 'standing-quad-stretch',
              sets: 1,
              reps: '30s',
              rest: 0
            }
          ]
        },
        {
          name: 'Runner Strength',
          focus: 'Injury prevention',
          exercises: [
            {
              exerciseId: 'reverse-lunge',
              sets: 3,
              reps: '10',
              rest: 60
            },
            {
              exerciseId: 'single-leg-glute-bridge',
              sets: 3,
              reps: '12',
              rest: 45
            },
            {
              exerciseId: 'bodyweight-calf-raise',
              sets: 3,
              reps: '20',
              rest: 45
            },
            {
              exerciseId: 'tibialis-raise',
              sets: 2,
              reps: '20',
              rest: 30
            },
            {
              exerciseId: 'lateral-lunge',
              sets: 2,
              reps: '10',
              rest: 45
            },
            {
              exerciseId: 'running-intervals',
              sets: 6,
              reps: '400 m',
              rest: 90
            }
          ]
        },
        {
          name: 'Long Run',
          focus: 'Endurance',
          exercises: [
            {
              exerciseId: 'long-run',
              sets: 1,
              reps: '60-90 min',
              rest: 0
            },
            {
              exerciseId: 'foam-roll-quads',
              sets: 1,
              reps: '60s',
              rest: 0
            },
            {
              exerciseId: 'foam-roll-calves',
              sets: 1,
              reps: '60s',
              rest: 0
            },
            {
              exerciseId: 'pigeon-pose',
              sets: 1,
              reps: '60s',
              rest: 0
            }
          ]
        }
      ]
    },
    {
      id: 'minimalist-full-body-2x',
      name: 'Minimalist Full Body 2x',
      level: 'beginner',
      goal: 'general',
      daysPerWeek: 2,
      weeks: 8,
      description: 'For busy people who can only train twice a week. Two efficient full-body sessions cover every major movement pattern in about 45 minutes each.',
      equipment: ['dumbbell', 'cable', 'machine'],
      days: [
        {
          name: 'Session 1',
          focus: 'Squat, push, pull',
          exercises: [
            {
              exerciseId: 'goblet-squat',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'dumbbell-bench-press',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'seated-cable-row',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'dumbbell-romanian-deadlift',
              sets: 2,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'pallof-press',
              sets: 2,
              reps: '10 per side',
              rest: 45
            }
          ]
        },
        {
          name: 'Session 2',
          focus: 'Hinge, press, pull',
          exercises: [
            {
              exerciseId: 'leg-press',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'lat-pulldown',
              sets: 3,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'seated-dumbbell-shoulder-press',
              sets: 3,
              reps: '8-12',
              rest: 90
            },
            {
              exerciseId: 'hip-thrust',
              sets: 2,
              reps: '10-12',
              rest: 90
            },
            {
              exerciseId: 'farmers-walk',
              sets: 2,
              reps: '40s',
              rest: 60
            }
          ]
        }
      ]
    }
  ];

  var programIndex = null;

  FF.data.programById = function (id) {
    if (!programIndex) {
      programIndex = new Map();
      FF.data.programs.forEach(function (p) {
        programIndex.set(p.id, p);
      });
    }
    return programIndex.get(id) || null;
  };
})();
