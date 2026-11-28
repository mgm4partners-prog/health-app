/*
 * FitFuel — built-in recipes and tips.
 * perServing macros are calculated from the linked foods in js/data/foods.js.
 * Exposes: FF.data.recipeCategories, FF.data.recipes, FF.data.recipeById(id), FF.data.tips
 */
(function () {
  'use strict';

  window.FF = window.FF || {};
  FF.data = FF.data || {};

  FF.data.recipeCategories = [
    {
      id: 'breakfast',
      name: 'Breakfast',
      icon: '🍳'
    },
    {
      id: 'lunch',
      name: 'Lunch',
      icon: '🥗'
    },
    {
      id: 'dinner',
      name: 'Dinner',
      icon: '🍽️'
    },
    {
      id: 'snack',
      name: 'Snack',
      icon: '🥕'
    },
    {
      id: 'smoothie',
      name: 'Smoothie',
      icon: '🥤'
    },
    {
      id: 'dessert',
      name: 'Dessert',
      icon: '🍨'
    },
    {
      id: 'meal-prep',
      name: 'Meal Prep',
      icon: '📦'
    }
  ];

  FF.data.recipes = [
    {
      id: 'berry-protein-overnight-oats',
      name: 'Berry Protein Overnight Oats',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'make-ahead',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'rolled-oats-dry',
          amount: 2,
          text: '1 cup rolled oats'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 1,
          text: '1 container (170 g) plain nonfat Greek yogurt'
        },
        {
          foodId: 'milk-skim',
          amount: 1,
          text: '1 cup skim milk'
        },
        {
          foodId: 'chia-seeds',
          amount: 1,
          text: '2 tbsp chia seeds'
        },
        {
          foodId: 'whey-protein-powder',
          amount: 1,
          text: '1 scoop vanilla whey protein'
        },
        {
          foodId: 'frozen-mixed-berries',
          amount: 1,
          text: '1 cup frozen mixed berries'
        },
        {
          foodId: 'honey',
          amount: 0.5,
          text: '1/2 tbsp honey'
        }
      ],
      steps: [
        'Whisk the milk, yogurt and protein powder in a bowl until no lumps remain.',
        'Stir in the oats, chia seeds and honey.',
        'Divide between two jars and top each with half of the berries.',
        'Cover and refrigerate at least 6 hours or overnight.',
        'Stir before eating; add a splash of milk if it is too thick.'
      ],
      perServing: {
        kcal: 411,
        protein: 32.3,
        carbs: 55.5,
        fat: 7.6
      }
    },
    {
      id: 'spinach-feta-egg-scramble',
      name: 'Spinach Feta Egg Scramble',
      category: 'breakfast',
      prepMin: 5,
      cookMin: 7,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'egg-large',
          amount: 2,
          text: '2 large eggs'
        },
        {
          foodId: 'liquid-egg-whites',
          amount: 1,
          text: '3 tbsp liquid egg whites'
        },
        {
          foodId: 'baby-spinach',
          amount: 0.5,
          text: '1 cup baby spinach'
        },
        {
          foodId: 'feta-cheese',
          amount: 0.5,
          text: '1/2 oz crumbled feta'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 0.33,
          text: '1/3 cup cherry tomatoes, halved'
        },
        {
          foodId: 'olive-oil',
          amount: 0.33,
          text: '1 tsp olive oil'
        },
        {
          foodId: 'black-pepper',
          amount: 0.25,
          text: 'Black pepper to taste'
        }
      ],
      steps: [
        'Warm the oil in a nonstick pan over medium heat.',
        'Add the tomatoes and spinach and cook until the spinach just wilts, about 1 minute.',
        'Whisk the eggs and egg whites together, pour into the pan and stir gently with a spatula.',
        'When the eggs are almost set, scatter the feta over the top and fold once more.',
        'Season with pepper and serve straight away.'
      ],
      perServing: {
        kcal: 263,
        protein: 20.9,
        carbs: 4.8,
        fat: 17.3
      }
    },
    {
      id: 'banana-oat-protein-pancakes',
      name: 'Banana Oat Protein Pancakes',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 10,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian'
      ],
      ingredients: [
        {
          foodId: 'oat-flour',
          amount: 2,
          text: '1/2 cup oat flour'
        },
        {
          foodId: 'whey-protein-powder',
          amount: 1,
          text: '1 scoop whey protein'
        },
        {
          foodId: 'banana',
          amount: 1,
          text: '1 ripe medium banana'
        },
        {
          foodId: 'egg-large',
          amount: 2,
          text: '2 large eggs'
        },
        {
          foodId: 'milk-skim',
          amount: 0.5,
          text: '1/2 cup skim milk'
        },
        {
          foodId: 'baking-powder',
          amount: 1,
          text: '1 tsp baking powder'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 0.5,
          text: '1/2 tsp cinnamon'
        },
        {
          foodId: 'blueberries',
          amount: 0.5,
          text: '1/2 cup blueberries, to serve'
        },
        {
          foodId: 'maple-syrup',
          amount: 1,
          text: '1 tbsp maple syrup, to serve'
        }
      ],
      steps: [
        'Mash the banana in a mixing bowl until smooth.',
        'Whisk in the eggs and milk, then add the oat flour, protein powder, baking powder and cinnamon.',
        'Let the batter rest for 3 minutes so the oats hydrate.',
        'Cook 1/4-cup portions on a lightly oiled pan over medium-low heat, flipping when bubbles form.',
        'Serve topped with blueberries and a drizzle of maple syrup.'
      ],
      perServing: {
        kcal: 359,
        protein: 25.1,
        carbs: 48.7,
        fat: 8.2
      }
    },
    {
      id: 'savory-cottage-cheese-toast',
      name: 'Savory Cottage Cheese Toast',
      category: 'breakfast',
      prepMin: 5,
      cookMin: 3,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'sourdough-bread',
          amount: 1,
          text: '1 slice sourdough bread'
        },
        {
          foodId: 'cottage-cheese-low-fat',
          amount: 1,
          text: '1/2 cup low-fat cottage cheese'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 0.5,
          text: '1/2 cup cherry tomatoes, quartered'
        },
        {
          foodId: 'cucumber',
          amount: 0.25,
          text: '1/4 cup diced cucumber'
        },
        {
          foodId: 'olive-oil',
          amount: 0.25,
          text: 'A drizzle of olive oil'
        },
        {
          foodId: 'black-pepper',
          amount: 0.25,
          text: 'Cracked black pepper'
        }
      ],
      steps: [
        'Toast the bread until crisp and golden.',
        'Spread the cottage cheese thickly over the toast.',
        'Pile the tomatoes and cucumber on top.',
        'Finish with a drizzle of olive oil and plenty of black pepper.'
      ],
      perServing: {
        kcal: 265,
        protein: 20.3,
        carbs: 33.5,
        fat: 5.7
      }
    },
    {
      id: 'sweet-potato-breakfast-hash',
      name: 'Sweet Potato Breakfast Hash',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 20,
      servings: 2,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'sweet-potato-baked',
          amount: 2,
          text: '2 medium sweet potatoes, diced'
        },
        {
          foodId: 'turkey-bacon',
          amount: 2,
          text: '4 slices turkey bacon, chopped'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, diced'
        },
        {
          foodId: 'onion',
          amount: 0.5,
          text: '1/2 onion, diced'
        },
        {
          foodId: 'egg-large',
          amount: 4,
          text: '4 large eggs'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'paprika',
          amount: 1,
          text: '1 tsp smoked paprika'
        }
      ],
      steps: [
        'Heat the oil in a large skillet and add the sweet potato. Cover and cook 8 minutes, stirring occasionally.',
        'Add the turkey bacon, onion, pepper and paprika and cook uncovered until the potatoes are tender and browned.',
        'Make four wells in the hash and crack an egg into each.',
        'Cover and cook 4 to 6 minutes until the whites are set.',
        'Divide between two plates and serve hot.'
      ],
      perServing: {
        kcal: 409,
        protein: 20.9,
        carbs: 31.7,
        fat: 21.9
      }
    },
    {
      id: 'tropical-chia-pudding',
      name: 'Tropical Chia Pudding',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'dairy-free',
        'make-ahead'
      ],
      ingredients: [
        {
          foodId: 'chia-seeds',
          amount: 2,
          text: '1/4 cup chia seeds'
        },
        {
          foodId: 'coconut-milk-beverage',
          amount: 1,
          text: '1 cup coconut milk beverage'
        },
        {
          foodId: 'mango',
          amount: 0.5,
          text: '1/2 cup diced mango'
        },
        {
          foodId: 'pineapple',
          amount: 0.5,
          text: '1/2 cup pineapple chunks'
        },
        {
          foodId: 'agave-syrup',
          amount: 0.5,
          text: '1/2 tbsp agave syrup'
        },
        {
          foodId: 'coconut-flakes-unsweetened',
          amount: 0.5,
          text: '2 tbsp unsweetened coconut flakes'
        }
      ],
      steps: [
        'Stir the chia seeds, coconut milk and agave together in a bowl.',
        'Wait 5 minutes, then stir again to break up any clumps.',
        'Cover and chill for at least 4 hours.',
        'Spoon into two bowls and top with mango, pineapple and coconut flakes.'
      ],
      perServing: {
        kcal: 233,
        protein: 4.9,
        carbs: 27.3,
        fat: 13.1
      }
    },
    {
      id: 'turkey-sausage-breakfast-burritos',
      name: 'Turkey Sausage Breakfast Burritos',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 15,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'meal-prep',
        'freezer-friendly'
      ],
      ingredients: [
        {
          foodId: 'ground-turkey-93-lean-raw',
          amount: 2,
          text: '8 oz lean ground turkey'
        },
        {
          foodId: 'egg-large',
          amount: 6,
          text: '6 large eggs'
        },
        {
          foodId: 'whole-wheat-tortilla',
          amount: 4,
          text: '4 medium whole wheat tortillas'
        },
        {
          foodId: 'black-beans-canned-drained',
          amount: 1,
          text: '1/2 cup black beans, rinsed'
        },
        {
          foodId: 'shredded-cheese-blend',
          amount: 1,
          text: '1/4 cup shredded cheese'
        },
        {
          foodId: 'salsa',
          amount: 2,
          text: '1/4 cup salsa'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        }
      ],
      steps: [
        'Brown the turkey with the cumin in a nonstick skillet, breaking it up as it cooks.',
        'Push the turkey aside, pour in the beaten eggs and scramble until just set.',
        'Fold in the black beans and salsa and warm through.',
        'Divide the filling among the tortillas, sprinkle with cheese and roll up tightly.',
        'Eat right away or wrap individually and freeze for up to 2 months.'
      ],
      perServing: {
        kcal: 386,
        protein: 27.7,
        carbs: 28.1,
        fat: 17.7
      }
    },
    {
      id: 'greek-yogurt-parfait',
      name: 'Greek Yogurt Parfait',
      category: 'breakfast',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'greek-yogurt-plain-2',
          amount: 1,
          text: '1 container (170 g) plain 2% Greek yogurt'
        },
        {
          foodId: 'granola',
          amount: 0.5,
          text: '1/4 cup granola'
        },
        {
          foodId: 'strawberries',
          amount: 0.5,
          text: '1/2 cup sliced strawberries'
        },
        {
          foodId: 'blueberries',
          amount: 0.33,
          text: '1/3 cup blueberries'
        },
        {
          foodId: 'honey',
          amount: 0.5,
          text: '1/2 tbsp honey'
        }
      ],
      steps: [
        'Spoon half the yogurt into a glass.',
        'Add half the berries and half the granola.',
        'Repeat the layers.',
        'Drizzle with honey just before eating so the granola stays crunchy.'
      ],
      perServing: {
        kcal: 358,
        protein: 22,
        carbs: 44.5,
        fat: 11.5
      }
    },
    {
      id: 'veggie-egg-muffin-cups',
      name: 'Veggie Egg Muffin Cups',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 20,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'low-carb',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'egg-large',
          amount: 8,
          text: '8 large eggs'
        },
        {
          foodId: 'milk-skim',
          amount: 0.25,
          text: '1/4 cup skim milk'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, finely diced'
        },
        {
          foodId: 'baby-spinach',
          amount: 1,
          text: '2 cups baby spinach, chopped'
        },
        {
          foodId: 'green-onions',
          amount: 1,
          text: '1/4 cup sliced green onions'
        },
        {
          foodId: 'cheddar-cheese',
          amount: 1.5,
          text: '1/3 cup shredded cheddar'
        },
        {
          foodId: 'cooking-spray',
          amount: 2,
          text: 'Cooking spray'
        }
      ],
      steps: [
        'Heat the oven to 180°C (350°F) and spray a 12-cup muffin tin.',
        'Divide the pepper, spinach and green onions among the cups.',
        'Whisk the eggs with the milk and a pinch of salt, then pour over the vegetables.',
        'Top each cup with a little cheddar.',
        'Bake 18 to 20 minutes until puffed and set. Cool and refrigerate up to 4 days (2 cups per serving).'
      ],
      perServing: {
        kcal: 138,
        protein: 11.1,
        carbs: 3,
        fat: 8.9
      }
    },
    {
      id: 'peanut-butter-banana-toast',
      name: 'Peanut Butter Banana Toast',
      category: 'breakfast',
      prepMin: 5,
      cookMin: 2,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'whole-wheat-bread',
          amount: 2,
          text: '2 slices whole wheat bread'
        },
        {
          foodId: 'natural-peanut-butter',
          amount: 1,
          text: '2 tbsp natural peanut butter'
        },
        {
          foodId: 'banana',
          amount: 1,
          text: '1 medium banana, sliced'
        },
        {
          foodId: 'chia-seeds',
          amount: 0.25,
          text: '1/2 tbsp chia seeds'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 0.25,
          text: 'Pinch of cinnamon'
        }
      ],
      steps: [
        'Toast the bread.',
        'Spread each slice with peanut butter.',
        'Layer the banana slices on top.',
        'Sprinkle with chia seeds and cinnamon.'
      ],
      perServing: {
        kcal: 488,
        protein: 18.3,
        carbs: 63.6,
        fat: 20.5
      }
    },
    {
      id: 'mediterranean-chickpea-salad',
      name: 'Mediterranean Chickpea Salad',
      category: 'lunch',
      prepMin: 15,
      cookMin: 0,
      servings: 3,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'high-fiber',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'chickpeas-canned-drained',
          amount: 3,
          text: '1 1/2 cups chickpeas, rinsed'
        },
        {
          foodId: 'cucumber',
          amount: 1,
          text: '1 cup diced cucumber'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 1,
          text: '1 cup cherry tomatoes, halved'
        },
        {
          foodId: 'red-onion',
          amount: 0.5,
          text: '1/4 cup finely diced red onion'
        },
        {
          foodId: 'feta-cheese',
          amount: 1.5,
          text: '1 1/2 oz crumbled feta'
        },
        {
          foodId: 'kalamata-olives',
          amount: 1,
          text: '5 kalamata olives, sliced'
        },
        {
          foodId: 'olive-oil',
          amount: 1.5,
          text: '1 1/2 tbsp olive oil'
        },
        {
          foodId: 'lemon-juice',
          amount: 2,
          text: '2 tbsp lemon juice'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp chopped parsley'
        }
      ],
      steps: [
        'Whisk the olive oil and lemon juice with a pinch of salt in a large bowl.',
        'Add the chickpeas, cucumber, tomatoes and red onion and toss well.',
        'Fold in the olives, feta and parsley.',
        'Serve right away or chill up to 3 days; the flavor improves after an hour.'
      ],
      perServing: {
        kcal: 274,
        protein: 10.3,
        carbs: 28.9,
        fat: 13.9
      }
    },
    {
      id: 'chicken-avocado-lettuce-wraps',
      name: 'Chicken Avocado Lettuce Wraps',
      category: 'lunch',
      prepMin: 15,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'low-carb',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'rotisserie-chicken-mixed-meat',
          amount: 3,
          text: '9 oz shredded cooked chicken'
        },
        {
          foodId: 'avocado',
          amount: 1,
          text: '1/2 medium avocado'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 0.3,
          text: '3 tbsp plain Greek yogurt'
        },
        {
          foodId: 'lime-juice',
          amount: 1,
          text: '1 tbsp lime juice'
        },
        {
          foodId: 'lettuce-romaine',
          amount: 2,
          text: '8 large romaine leaves'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 0.5,
          text: '1/2 cup cherry tomatoes, diced'
        },
        {
          foodId: 'red-onion',
          amount: 0.25,
          text: '2 tbsp minced red onion'
        }
      ],
      steps: [
        'Mash the avocado with the yogurt and lime juice until creamy.',
        'Stir in the chicken, tomatoes and red onion; season with salt and pepper.',
        'Spoon the mixture into the lettuce leaves.',
        'Roll up and eat immediately.'
      ],
      perServing: {
        kcal: 371,
        protein: 39.2,
        carbs: 9.7,
        fat: 19.6
      }
    },
    {
      id: 'tuna-white-bean-salad',
      name: 'Tuna White Bean Salad',
      category: 'lunch',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'tuna-canned-in-water',
          amount: 1,
          text: '1 can tuna, drained'
        },
        {
          foodId: 'cannellini-beans-canned',
          amount: 2,
          text: '1 cup cannellini beans, rinsed'
        },
        {
          foodId: 'arugula',
          amount: 2,
          text: '2 cups arugula'
        },
        {
          foodId: 'red-onion',
          amount: 0.25,
          text: '2 tbsp thinly sliced red onion'
        },
        {
          foodId: 'capers',
          amount: 1,
          text: '1 tbsp capers'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'red-wine-vinegar',
          amount: 1,
          text: '1 tbsp red wine vinegar'
        }
      ],
      steps: [
        'Whisk the olive oil and vinegar in a bowl.',
        'Add the beans, onion and capers and toss to coat.',
        'Flake in the tuna and fold gently so it stays in chunks.',
        'Serve over the arugula.'
      ],
      perServing: {
        kcal: 264,
        protein: 25.7,
        carbs: 20.8,
        fat: 8
      }
    },
    {
      id: 'turkey-hummus-pita-pockets',
      name: 'Turkey Hummus Pita Pockets',
      category: 'lunch',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'pita-bread-whole-wheat',
          amount: 1,
          text: '1 large whole wheat pita, halved'
        },
        {
          foodId: 'turkey-breast-deli-sliced',
          amount: 2,
          text: '4 oz sliced turkey breast'
        },
        {
          foodId: 'hummus',
          amount: 2,
          text: '1/4 cup hummus'
        },
        {
          foodId: 'cucumber',
          amount: 0.5,
          text: '1/2 cup sliced cucumber'
        },
        {
          foodId: 'mixed-salad-greens',
          amount: 0.5,
          text: '1 cup mixed greens'
        },
        {
          foodId: 'roasted-red-peppers-jarred',
          amount: 1,
          text: '1/4 cup roasted red peppers'
        }
      ],
      steps: [
        'Open each pita half carefully to form a pocket.',
        'Spread the inside with hummus.',
        'Fill with turkey, cucumber, peppers and greens.',
        'Wrap in foil if packing for later.'
      ],
      perServing: {
        kcal: 209,
        protein: 17.3,
        carbs: 25.7,
        fat: 4.8
      }
    },
    {
      id: 'quinoa-black-bean-power-bowl',
      name: 'Quinoa Black Bean Power Bowl',
      category: 'lunch',
      prepMin: 15,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-fiber',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'quinoa-cooked',
          amount: 3,
          text: '3 cups cooked quinoa'
        },
        {
          foodId: 'black-beans-canned-drained',
          amount: 3,
          text: '1 1/2 cups black beans, rinsed'
        },
        {
          foodId: 'corn-kernels-frozen',
          amount: 2,
          text: '1 cup corn kernels, thawed'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, diced'
        },
        {
          foodId: 'avocado',
          amount: 2,
          text: '1 avocado, diced'
        },
        {
          foodId: 'pico-de-gallo',
          amount: 2,
          text: '1/2 cup pico de gallo'
        },
        {
          foodId: 'lime-juice',
          amount: 2,
          text: '2 tbsp lime juice'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        }
      ],
      steps: [
        'Toss the warm quinoa with lime juice, cumin and a pinch of salt.',
        'Divide the quinoa among four containers.',
        'Top with black beans, corn and red pepper in separate sections.',
        'Add avocado and pico de gallo just before serving to keep them fresh.'
      ],
      perServing: {
        kcal: 387,
        protein: 14.6,
        carbs: 60.8,
        fat: 10.9
      }
    },
    {
      id: 'lemon-herb-lentil-soup',
      name: 'Lemon Herb Lentil Soup',
      category: 'lunch',
      prepMin: 15,
      cookMin: 35,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-fiber',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'lentils-dry',
          amount: 6,
          text: '1 1/2 cups dry green lentils, rinsed'
        },
        {
          foodId: 'vegetable-broth',
          amount: 6,
          text: '6 cups vegetable broth'
        },
        {
          foodId: 'carrot',
          amount: 2,
          text: '2 carrots, diced'
        },
        {
          foodId: 'celery',
          amount: 2,
          text: '2 stalks celery, diced'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'baby-spinach',
          amount: 1,
          text: '2 cups baby spinach'
        },
        {
          foodId: 'lemon-juice',
          amount: 2,
          text: '2 tbsp lemon juice'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        }
      ],
      steps: [
        'Heat the oil in a large pot and cook the onion, carrot and celery for 6 minutes.',
        'Add the garlic and cumin and stir for 30 seconds until fragrant.',
        'Pour in the lentils and broth, bring to a boil, then simmer 25 to 30 minutes until the lentils are soft.',
        'Stir in the spinach until wilted, then add the lemon juice.',
        'Season to taste and serve, or cool and refrigerate up to 5 days.'
      ],
      perServing: {
        kcal: 231,
        protein: 13.5,
        carbs: 38.6,
        fat: 2.9
      }
    },
    {
      id: 'asian-sesame-chicken-salad',
      name: 'Asian Sesame Chicken Salad',
      category: 'lunch',
      prepMin: 20,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'chicken-breast-skinless-cooked',
          amount: 2,
          text: '6 oz cooked chicken breast, sliced'
        },
        {
          foodId: 'cabbage-green',
          amount: 1,
          text: '1 cup shredded green cabbage'
        },
        {
          foodId: 'red-cabbage',
          amount: 1,
          text: '1 cup shredded red cabbage'
        },
        {
          foodId: 'carrot',
          amount: 1,
          text: '1 carrot, shredded'
        },
        {
          foodId: 'edamame-shelled',
          amount: 0.5,
          text: '1/2 cup shelled edamame'
        },
        {
          foodId: 'sesame-oil',
          amount: 0.5,
          text: '1/2 tbsp toasted sesame oil'
        },
        {
          foodId: 'rice-vinegar',
          amount: 2,
          text: '2 tbsp rice vinegar'
        },
        {
          foodId: 'low-sodium-soy-sauce',
          amount: 1,
          text: '1 tbsp low-sodium soy sauce'
        },
        {
          foodId: 'honey',
          amount: 0.5,
          text: '1/2 tbsp honey'
        },
        {
          foodId: 'sesame-seeds',
          amount: 1,
          text: '1 tbsp sesame seeds'
        }
      ],
      steps: [
        'Whisk the sesame oil, vinegar, soy sauce and honey in a large bowl.',
        'Add both cabbages, the carrot and the edamame and toss well.',
        'Divide between two plates and top with the sliced chicken.',
        'Sprinkle with sesame seeds.'
      ],
      perServing: {
        kcal: 304,
        protein: 34,
        carbs: 18,
        fat: 10.8
      }
    },
    {
      id: 'caprese-chicken-sandwich',
      name: 'Caprese Chicken Sandwich',
      category: 'lunch',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'ciabatta-roll',
          amount: 2,
          text: '2 ciabatta rolls'
        },
        {
          foodId: 'chicken-breast-skinless-cooked',
          amount: 2,
          text: '6 oz cooked chicken breast, sliced'
        },
        {
          foodId: 'fresh-mozzarella',
          amount: 2,
          text: '2 oz fresh mozzarella, sliced'
        },
        {
          foodId: 'tomato',
          amount: 1,
          text: '1 tomato, sliced'
        },
        {
          foodId: 'pesto',
          amount: 1,
          text: '1 tbsp pesto'
        },
        {
          foodId: 'arugula',
          amount: 1,
          text: '1 cup arugula'
        },
        {
          foodId: 'balsamic-vinegar',
          amount: 0.5,
          text: '1/2 tbsp balsamic vinegar'
        }
      ],
      steps: [
        'Split the rolls and spread the cut sides with pesto.',
        'Layer chicken, mozzarella and tomato on the bottom halves.',
        'Top with arugula and a few drops of balsamic.',
        'Close the sandwiches and press lightly before slicing.'
      ],
      perServing: {
        kcal: 472,
        protein: 40.5,
        carbs: 40.9,
        fat: 15.2
      }
    },
    {
      id: 'egg-fried-cauliflower-rice',
      name: 'Egg Fried Cauliflower Rice',
      category: 'lunch',
      prepMin: 10,
      cookMin: 10,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'cauliflower-rice',
          amount: 3,
          text: '3 cups cauliflower rice'
        },
        {
          foodId: 'egg-large',
          amount: 3,
          text: '3 large eggs'
        },
        {
          foodId: 'peas-green',
          amount: 0.5,
          text: '1/2 cup peas'
        },
        {
          foodId: 'carrot',
          amount: 1,
          text: '1 carrot, finely diced'
        },
        {
          foodId: 'green-onions',
          amount: 1,
          text: '1/4 cup sliced green onions'
        },
        {
          foodId: 'tamari',
          amount: 1.5,
          text: '1 1/2 tbsp tamari'
        },
        {
          foodId: 'sesame-oil',
          amount: 1,
          text: '1 tbsp sesame oil'
        },
        {
          foodId: 'garlic',
          amount: 2,
          text: '2 cloves garlic, minced'
        }
      ],
      steps: [
        'Heat half the sesame oil in a wok over high heat and scramble the eggs; remove to a plate.',
        'Add the remaining oil, the carrot and garlic and stir-fry 2 minutes.',
        'Add the cauliflower rice and peas and stir-fry 4 to 5 minutes until tender but not mushy.',
        'Return the eggs, add the tamari and green onions and toss to combine.'
      ],
      perServing: {
        kcal: 271,
        protein: 16.9,
        carbs: 20.3,
        fat: 14.6
      }
    },
    {
      id: 'sheet-pan-lemon-garlic-salmon',
      name: 'Sheet Pan Lemon Garlic Salmon',
      category: 'dinner',
      prepMin: 10,
      cookMin: 18,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'omega-3'
      ],
      ingredients: [
        {
          foodId: 'salmon-fillet-raw',
          amount: 4,
          text: '4 salmon fillets (4 oz each)'
        },
        {
          foodId: 'asparagus',
          amount: 3,
          text: '1 bunch asparagus, trimmed'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 1,
          text: '1 cup cherry tomatoes'
        },
        {
          foodId: 'olive-oil',
          amount: 1.5,
          text: '1 1/2 tbsp olive oil'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'lemon',
          amount: 1,
          text: '1 lemon, sliced'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp chopped dill'
        }
      ],
      steps: [
        'Heat the oven to 200°C (400°F) and line a sheet pan with parchment.',
        'Toss the asparagus and tomatoes with half the oil and spread on the pan.',
        'Nestle the salmon among the vegetables, brush with the remaining oil and top with garlic and lemon slices.',
        'Roast 14 to 18 minutes until the salmon flakes easily.',
        'Scatter the dill over everything before serving.'
      ],
      perServing: {
        kcal: 307,
        protein: 25.2,
        carbs: 6.4,
        fat: 20.3
      }
    },
    {
      id: 'turkey-taco-lettuce-boats',
      name: 'Turkey Taco Lettuce Boats',
      category: 'dinner',
      prepMin: 10,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'ground-turkey-93-lean-raw',
          amount: 4,
          text: '1 lb lean ground turkey'
        },
        {
          foodId: 'taco-seasoning',
          amount: 2,
          text: '4 tsp taco seasoning'
        },
        {
          foodId: 'canned-diced-tomatoes',
          amount: 1,
          text: '1/2 cup diced tomatoes'
        },
        {
          foodId: 'lettuce-romaine',
          amount: 4,
          text: '12 romaine hearts leaves'
        },
        {
          foodId: 'avocado',
          amount: 1,
          text: '1/2 avocado, diced'
        },
        {
          foodId: 'light-sour-cream',
          amount: 2,
          text: '1/4 cup light sour cream'
        },
        {
          foodId: 'shredded-cheese-blend',
          amount: 1,
          text: '1/4 cup shredded cheese'
        },
        {
          foodId: 'salsa',
          amount: 2,
          text: '1/4 cup salsa'
        }
      ],
      steps: [
        'Brown the turkey in a large skillet over medium-high heat.',
        'Stir in the taco seasoning and diced tomatoes and simmer 5 minutes until thick.',
        'Arrange the lettuce leaves on a platter and spoon the filling into them.',
        'Top with avocado, cheese, salsa and sour cream.'
      ],
      perServing: {
        kcal: 285,
        protein: 25,
        carbs: 8.9,
        fat: 16.3
      }
    },
    {
      id: 'one-pan-chicken-fajitas',
      name: 'One-Pan Chicken Fajitas',
      category: 'dinner',
      prepMin: 15,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'chicken-breast-raw',
          amount: 6,
          text: '600 g chicken breast, sliced into strips'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, sliced'
        },
        {
          foodId: 'bell-pepper-green',
          amount: 1,
          text: '1 green bell pepper, sliced'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, sliced'
        },
        {
          foodId: 'avocado-oil',
          amount: 1.5,
          text: '1 1/2 tbsp avocado oil'
        },
        {
          foodId: 'chili-powder',
          amount: 2,
          text: '2 tsp chili powder'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        },
        {
          foodId: 'lime-juice',
          amount: 2,
          text: '2 tbsp lime juice'
        },
        {
          foodId: 'corn-tortilla',
          amount: 8,
          text: '8 corn tortillas'
        },
        {
          foodId: 'pico-de-gallo',
          amount: 2,
          text: '1/2 cup pico de gallo'
        }
      ],
      steps: [
        'Toss the chicken with the chili powder, cumin, half the oil and a pinch of salt.',
        'Sear the chicken in a hot skillet for 5 to 6 minutes until cooked through; set aside.',
        'Add the remaining oil, peppers and onion and cook until charred at the edges but still crisp.',
        'Return the chicken, squeeze over the lime juice and toss.',
        'Serve with warm tortillas and pico de gallo.'
      ],
      perServing: {
        kcal: 381,
        protein: 38.2,
        carbs: 32,
        fat: 11.1
      }
    },
    {
      id: 'beef-and-broccoli-stir-fry',
      name: 'Beef and Broccoli Stir-Fry',
      category: 'dinner',
      prepMin: 15,
      cookMin: 12,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'sirloin-steak-raw',
          amount: 4,
          text: '1 lb sirloin, thinly sliced'
        },
        {
          foodId: 'broccoli-raw',
          amount: 4,
          text: '4 cups broccoli florets'
        },
        {
          foodId: 'low-sodium-soy-sauce',
          amount: 3,
          text: '3 tbsp low-sodium soy sauce'
        },
        {
          foodId: 'oyster-sauce',
          amount: 1,
          text: '1 tbsp oyster sauce'
        },
        {
          foodId: 'honey',
          amount: 1,
          text: '1 tbsp honey'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'fresh-ginger',
          amount: 2,
          text: '2 tsp grated ginger'
        },
        {
          foodId: 'sesame-oil',
          amount: 1,
          text: '1 tbsp sesame oil'
        },
        {
          foodId: 'brown-rice-cooked',
          amount: 2,
          text: '2 cups cooked brown rice'
        }
      ],
      steps: [
        'Mix the soy sauce, oyster sauce and honey in a small bowl.',
        'Heat half the sesame oil in a wok until smoking and sear the beef in two batches; set aside.',
        'Add the remaining oil, garlic, ginger and broccoli plus a splash of water. Cover and steam 3 minutes.',
        'Return the beef, pour in the sauce and toss until glossy.',
        'Serve over brown rice.'
      ],
      perServing: {
        kcal: 378,
        protein: 30.2,
        carbs: 34.8,
        fat: 13.1
      }
    },
    {
      id: 'baked-cod-with-herb-crust',
      name: 'Baked Cod with Herb Crust',
      category: 'dinner',
      prepMin: 10,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'low-fat'
      ],
      ingredients: [
        {
          foodId: 'cod-fillet-raw',
          amount: 4,
          text: '4 cod fillets (4 oz each)'
        },
        {
          foodId: 'panko-breadcrumbs',
          amount: 2,
          text: '1/2 cup panko breadcrumbs'
        },
        {
          foodId: 'parmesan-cheese-grated',
          amount: 2,
          text: '2 tbsp grated parmesan'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp chopped parsley'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'lemon',
          amount: 1,
          text: '1 lemon, zested and cut into wedges'
        },
        {
          foodId: 'green-beans',
          amount: 4,
          text: '4 cups green beans, steamed'
        }
      ],
      steps: [
        'Heat the oven to 210°C (410°F) and line a baking tray.',
        'Combine the panko, parmesan, parsley, lemon zest and olive oil.',
        'Place the cod on the tray and press the crumb mixture on top.',
        'Bake 12 to 15 minutes until the crust is golden and the fish is opaque.',
        'Serve with steamed green beans and lemon wedges.'
      ],
      perServing: {
        kcal: 209,
        protein: 24.5,
        carbs: 16.9,
        fat: 5.6
      }
    },
    {
      id: 'chickpea-spinach-coconut-curry',
      name: 'Chickpea Spinach Coconut Curry',
      category: 'dinner',
      prepMin: 10,
      cookMin: 25,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-fiber'
      ],
      ingredients: [
        {
          foodId: 'chickpeas-canned-drained',
          amount: 6,
          text: '3 cups chickpeas, rinsed'
        },
        {
          foodId: 'light-coconut-milk',
          amount: 4,
          text: '1 cup light coconut milk'
        },
        {
          foodId: 'crushed-tomatoes',
          amount: 2,
          text: '1 cup crushed tomatoes'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'fresh-ginger',
          amount: 2,
          text: '2 tsp grated ginger'
        },
        {
          foodId: 'curry-powder',
          amount: 2,
          text: '2 tsp curry powder'
        },
        {
          foodId: 'turmeric-ground',
          amount: 0.5,
          text: '1/2 tsp turmeric'
        },
        {
          foodId: 'baby-spinach',
          amount: 2,
          text: '4 cups baby spinach'
        },
        {
          foodId: 'coconut-oil',
          amount: 1,
          text: '1 tbsp coconut oil'
        },
        {
          foodId: 'basmati-rice-cooked',
          amount: 2,
          text: '2 cups cooked basmati rice'
        }
      ],
      steps: [
        'Melt the coconut oil in a deep pan and cook the onion until soft, about 6 minutes.',
        'Add the garlic, ginger, curry powder and turmeric and stir for 1 minute.',
        'Add the tomatoes, coconut milk and chickpeas and simmer 15 minutes.',
        'Stir in the spinach a handful at a time until wilted.',
        'Season and serve over basmati rice.'
      ],
      perServing: {
        kcal: 435,
        protein: 16.1,
        carbs: 67.6,
        fat: 12.3
      }
    },
    {
      id: 'turkey-meatballs-in-marinara',
      name: 'Turkey Meatballs in Marinara',
      category: 'dinner',
      prepMin: 20,
      cookMin: 25,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'ground-turkey-93-lean-raw',
          amount: 4,
          text: '1 lb lean ground turkey'
        },
        {
          foodId: 'egg-large',
          amount: 1,
          text: '1 large egg'
        },
        {
          foodId: 'breadcrumbs-plain',
          amount: 1,
          text: '1/4 cup breadcrumbs'
        },
        {
          foodId: 'parmesan-cheese-grated',
          amount: 3,
          text: '3 tbsp grated parmesan'
        },
        {
          foodId: 'garlic',
          amount: 2,
          text: '2 cloves garlic, minced'
        },
        {
          foodId: 'italian-seasoning',
          amount: 2,
          text: '2 tsp Italian seasoning'
        },
        {
          foodId: 'marinara-sauce',
          amount: 4,
          text: '2 cups marinara sauce'
        },
        {
          foodId: 'whole-wheat-spaghetti-cooked',
          amount: 4,
          text: '4 cups cooked whole wheat spaghetti'
        }
      ],
      steps: [
        'Heat the oven to 200°C (400°F).',
        'Mix the turkey, egg, breadcrumbs, parmesan, garlic and seasoning without overworking.',
        'Roll into 16 meatballs and bake on a lined tray for 15 minutes.',
        'Warm the marinara in a pan, add the meatballs and simmer 10 minutes.',
        'Serve over the spaghetti.'
      ],
      perServing: {
        kcal: 474,
        protein: 34.6,
        carbs: 53.1,
        fat: 14.5
      }
    },
    {
      id: 'shrimp-zucchini-noodle-scampi',
      name: 'Shrimp Zucchini Noodle Scampi',
      category: 'dinner',
      prepMin: 15,
      cookMin: 10,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'shrimp-raw',
          amount: 2,
          text: '8 oz raw shrimp, peeled'
        },
        {
          foodId: 'zucchini-noodles',
          amount: 3,
          text: '3 cups zucchini noodles'
        },
        {
          foodId: 'butter-unsalted',
          amount: 1,
          text: '1 tbsp butter'
        },
        {
          foodId: 'olive-oil',
          amount: 0.5,
          text: '1/2 tbsp olive oil'
        },
        {
          foodId: 'garlic',
          amount: 4,
          text: '4 cloves garlic, sliced'
        },
        {
          foodId: 'lemon-juice',
          amount: 2,
          text: '2 tbsp lemon juice'
        },
        {
          foodId: 'parmesan-cheese-grated',
          amount: 2,
          text: '2 tbsp grated parmesan'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp chopped parsley'
        }
      ],
      steps: [
        'Heat the butter and oil in a large skillet and add the garlic for 30 seconds.',
        'Add the shrimp and cook 1 to 2 minutes per side until pink; transfer to a plate.',
        'Toss the zucchini noodles in the pan for 2 minutes so they warm but stay firm.',
        'Return the shrimp with the lemon juice and parsley and toss together.',
        'Finish with parmesan.'
      ],
      perServing: {
        kcal: 241,
        protein: 27.8,
        carbs: 9.2,
        fat: 11.7
      }
    },
    {
      id: 'stuffed-sweet-potatoes-with-black-beans',
      name: 'Stuffed Sweet Potatoes with Black Beans',
      category: 'dinner',
      prepMin: 10,
      cookMin: 45,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'high-fiber'
      ],
      ingredients: [
        {
          foodId: 'sweet-potato-baked',
          amount: 4,
          text: '4 medium sweet potatoes'
        },
        {
          foodId: 'black-beans-canned-drained',
          amount: 3,
          text: '1 1/2 cups black beans, rinsed'
        },
        {
          foodId: 'corn-kernels-frozen',
          amount: 1,
          text: '1/2 cup corn kernels'
        },
        {
          foodId: 'salsa',
          amount: 4,
          text: '1/2 cup salsa'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 0.75,
          text: '1/2 cup plain Greek yogurt'
        },
        {
          foodId: 'shredded-cheese-blend',
          amount: 1,
          text: '1/4 cup shredded cheese'
        },
        {
          foodId: 'green-onions',
          amount: 1,
          text: '1/4 cup sliced green onions'
        }
      ],
      steps: [
        'Prick the sweet potatoes and bake at 200°C (400°F) for 40 to 45 minutes until soft.',
        'Warm the beans, corn and salsa together in a small pan.',
        'Split the potatoes open and fluff the flesh with a fork.',
        'Spoon in the bean mixture and top with cheese, yogurt and green onions.'
      ],
      perServing: {
        kcal: 265,
        protein: 13.9,
        carbs: 46.4,
        fat: 3
      }
    },
    {
      id: 'herb-roasted-chicken-thighs-and-vegetables',
      name: 'Herb-Roasted Chicken Thighs and Vegetables',
      category: 'dinner',
      prepMin: 15,
      cookMin: 35,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'chicken-thigh-skinless-raw',
          amount: 6,
          text: '600 g boneless skinless chicken thighs'
        },
        {
          foodId: 'red-potatoes-boiled',
          amount: 2,
          text: '2 cups baby potatoes, halved'
        },
        {
          foodId: 'carrot',
          amount: 3,
          text: '3 carrots, cut into sticks'
        },
        {
          foodId: 'red-onion',
          amount: 1,
          text: '1 red onion, cut into wedges'
        },
        {
          foodId: 'olive-oil',
          amount: 2,
          text: '2 tbsp olive oil'
        },
        {
          foodId: 'garlic-powder',
          amount: 1,
          text: '1 tsp garlic powder'
        },
        {
          foodId: 'italian-seasoning',
          amount: 2,
          text: '2 tsp dried herbs'
        },
        {
          foodId: 'paprika',
          amount: 1,
          text: '1 tsp paprika'
        }
      ],
      steps: [
        'Heat the oven to 220°C (425°F).',
        'Toss the potatoes, carrots and onion with half the oil and spread on a large tray. Roast 10 minutes.',
        'Rub the chicken with the remaining oil, herbs, garlic powder, paprika and salt.',
        'Add the chicken to the tray and roast 22 to 25 minutes until it reaches 74°C (165°F) inside.',
        'Rest 5 minutes before serving.'
      ],
      perServing: {
        kcal: 340,
        protein: 32,
        carbs: 22.4,
        fat: 13.2
      }
    },
    {
      id: 'tofu-vegetable-stir-fry',
      name: 'Tofu Vegetable Stir-Fry',
      category: 'dinner',
      prepMin: 15,
      cookMin: 15,
      servings: 3,
      difficulty: 'easy',
      tags: [
        'vegan',
        'dairy-free',
        'high-protein'
      ],
      ingredients: [
        {
          foodId: 'tofu-firm',
          amount: 4,
          text: '400 g firm tofu, pressed and cubed'
        },
        {
          foodId: 'stir-fry-vegetable-mix',
          amount: 4,
          text: '4 cups stir-fry vegetables'
        },
        {
          foodId: 'low-sodium-soy-sauce',
          amount: 2,
          text: '2 tbsp low-sodium soy sauce'
        },
        {
          foodId: 'sweet-chili-sauce',
          amount: 1,
          text: '1 tbsp sweet chili sauce'
        },
        {
          foodId: 'garlic',
          amount: 2,
          text: '2 cloves garlic, minced'
        },
        {
          foodId: 'fresh-ginger',
          amount: 1,
          text: '1 tsp grated ginger'
        },
        {
          foodId: 'peanut-oil',
          amount: 1.5,
          text: '1 1/2 tbsp peanut oil'
        },
        {
          foodId: 'jasmine-rice-cooked',
          amount: 1.5,
          text: '1 1/2 cups cooked jasmine rice'
        }
      ],
      steps: [
        'Pat the tofu dry and fry in half the oil over medium-high heat until golden on all sides; set aside.',
        'Add the rest of the oil, garlic and ginger and stir for 30 seconds.',
        'Add the vegetables and stir-fry 4 to 5 minutes until crisp-tender.',
        'Return the tofu, add soy sauce and chili sauce and toss to coat.',
        'Serve with jasmine rice.'
      ],
      perServing: {
        kcal: 417,
        protein: 28.2,
        carbs: 38.9,
        fat: 18.6
      }
    },
    {
      id: 'lean-beef-chili',
      name: 'Lean Beef Chili',
      category: 'dinner',
      prepMin: 15,
      cookMin: 40,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'high-fiber',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'beef-ground-90-lean-raw',
          amount: 4,
          text: '1 lb 90% lean ground beef'
        },
        {
          foodId: 'kidney-beans-canned-drained',
          amount: 3,
          text: '1 1/2 cups kidney beans, rinsed'
        },
        {
          foodId: 'black-beans-canned-drained',
          amount: 3,
          text: '1 1/2 cups black beans, rinsed'
        },
        {
          foodId: 'crushed-tomatoes',
          amount: 4,
          text: '2 cups crushed tomatoes'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'bell-pepper-green',
          amount: 1,
          text: '1 green bell pepper, diced'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'chili-powder',
          amount: 3,
          text: '1 tbsp chili powder'
        },
        {
          foodId: 'cumin-ground',
          amount: 2,
          text: '2 tsp ground cumin'
        },
        {
          foodId: 'low-sodium-chicken-broth',
          amount: 1,
          text: '1 cup low-sodium broth'
        }
      ],
      steps: [
        'Brown the beef in a large pot, then add the onion and pepper and cook 5 minutes.',
        'Stir in the garlic, chili powder and cumin for 1 minute.',
        'Add the tomatoes, beans and broth and bring to a simmer.',
        'Cook uncovered 30 minutes, stirring now and then, until thick.',
        'Portion into containers; keeps 4 days in the fridge or 3 months frozen.'
      ],
      perServing: {
        kcal: 294,
        protein: 24.7,
        carbs: 29.8,
        fat: 8.6
      }
    },
    {
      id: 'pork-tenderloin-with-apples',
      name: 'Pork Tenderloin with Apples',
      category: 'dinner',
      prepMin: 10,
      cookMin: 30,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'gluten-free'
      ],
      ingredients: [
        {
          foodId: 'pork-tenderloin-cooked',
          amount: 5,
          text: '1 1/4 lb pork tenderloin'
        },
        {
          foodId: 'apple',
          amount: 2,
          text: '2 apples, sliced'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, sliced'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'dijon-mustard',
          amount: 2,
          text: '2 tsp Dijon mustard'
        },
        {
          foodId: 'maple-syrup',
          amount: 1,
          text: '1 tbsp maple syrup'
        },
        {
          foodId: 'brussels-sprouts',
          amount: 3,
          text: '3 cups Brussels sprouts, halved'
        }
      ],
      steps: [
        'Heat the oven to 200°C (400°F).',
        'Sear the pork on all sides in an oven-safe skillet with the oil.',
        'Brush the pork with mustard and maple syrup, then surround it with apples, onion and Brussels sprouts.',
        'Roast 18 to 22 minutes until the pork reaches 63°C (145°F).',
        'Rest 5 minutes, slice and serve with the roasted fruit and vegetables.'
      ],
      perServing: {
        kcal: 298,
        protein: 31.5,
        carbs: 26.8,
        fat: 8.1
      }
    },
    {
      id: 'mushroom-spinach-whole-wheat-pasta',
      name: 'Mushroom Spinach Whole Wheat Pasta',
      category: 'dinner',
      prepMin: 10,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'whole-wheat-pasta-dry',
          amount: 4,
          text: '8 oz whole wheat pasta'
        },
        {
          foodId: 'mushrooms-white',
          amount: 3,
          text: '3 cups sliced mushrooms'
        },
        {
          foodId: 'baby-spinach',
          amount: 2,
          text: '4 cups baby spinach'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'olive-oil',
          amount: 2,
          text: '2 tbsp olive oil'
        },
        {
          foodId: 'ricotta-part-skim',
          amount: 1,
          text: '1/2 cup part-skim ricotta'
        },
        {
          foodId: 'parmesan-cheese-grated',
          amount: 4,
          text: '1/4 cup grated parmesan'
        },
        {
          foodId: 'lemon-juice',
          amount: 1,
          text: '1 tbsp lemon juice'
        }
      ],
      steps: [
        'Cook the pasta in salted water until al dente, reserving 1/2 cup of the cooking water.',
        'Meanwhile, saute the mushrooms in the oil until browned, then add the garlic for 1 minute.',
        'Add the spinach and stir until wilted.',
        'Toss in the pasta, ricotta, lemon juice and enough pasta water to make a light sauce.',
        'Serve topped with parmesan.'
      ],
      perServing: {
        kcal: 325,
        protein: 16.1,
        carbs: 44.6,
        fat: 12.4
      }
    },
    {
      id: 'teriyaki-salmon-rice-bowls',
      name: 'Teriyaki Salmon Rice Bowls',
      category: 'dinner',
      prepMin: 10,
      cookMin: 15,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'salmon-fillet-raw',
          amount: 2,
          text: '2 salmon fillets (4 oz each)'
        },
        {
          foodId: 'teriyaki-sauce',
          amount: 2,
          text: '2 tbsp teriyaki sauce'
        },
        {
          foodId: 'brown-rice-cooked',
          amount: 1,
          text: '1 cup cooked brown rice'
        },
        {
          foodId: 'edamame-shelled',
          amount: 0.5,
          text: '1/2 cup shelled edamame'
        },
        {
          foodId: 'cucumber',
          amount: 0.5,
          text: '1/2 cup sliced cucumber'
        },
        {
          foodId: 'carrot',
          amount: 1,
          text: '1 carrot, shredded'
        },
        {
          foodId: 'sesame-seeds',
          amount: 1,
          text: '1 tbsp sesame seeds'
        },
        {
          foodId: 'green-onions',
          amount: 0.5,
          text: '2 tbsp sliced green onions'
        }
      ],
      steps: [
        'Brush the salmon with half the teriyaki sauce and bake at 200°C (400°F) for 12 to 15 minutes.',
        'Warm the rice and edamame.',
        'Divide the rice between two bowls and arrange the edamame, cucumber and carrot on top.',
        'Add the salmon, drizzle with the rest of the sauce and sprinkle with sesame seeds and green onions.'
      ],
      perServing: {
        kcal: 450,
        protein: 32.6,
        carbs: 34.1,
        fat: 20.3
      }
    },
    {
      id: 'roasted-spiced-chickpeas',
      name: 'Roasted Spiced Chickpeas',
      category: 'snack',
      prepMin: 5,
      cookMin: 30,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-fiber'
      ],
      ingredients: [
        {
          foodId: 'chickpeas-canned-drained',
          amount: 4,
          text: '2 cups chickpeas, rinsed and dried'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'paprika',
          amount: 1,
          text: '1 tsp smoked paprika'
        },
        {
          foodId: 'cumin-ground',
          amount: 0.5,
          text: '1/2 tsp cumin'
        },
        {
          foodId: 'garlic-powder',
          amount: 0.5,
          text: '1/2 tsp garlic powder'
        },
        {
          foodId: 'salt',
          amount: 1,
          text: '1/4 tsp salt'
        }
      ],
      steps: [
        'Heat the oven to 200°C (400°F).',
        'Pat the chickpeas completely dry and remove any loose skins.',
        'Toss with oil and spices and spread in a single layer.',
        'Roast 25 to 30 minutes, shaking the pan halfway, until crunchy.',
        'Cool fully before storing in an open jar so they stay crisp.'
      ],
      perServing: {
        kcal: 173,
        protein: 7.5,
        carbs: 23.3,
        fat: 6
      }
    },
    {
      id: 'no-bake-peanut-butter-energy-bites',
      name: 'No-Bake Peanut Butter Energy Bites',
      category: 'snack',
      prepMin: 15,
      cookMin: 0,
      servings: 12,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'make-ahead'
      ],
      ingredients: [
        {
          foodId: 'rolled-oats-dry',
          amount: 2.5,
          text: '1 1/4 cups rolled oats'
        },
        {
          foodId: 'natural-peanut-butter',
          amount: 2,
          text: '1/4 cup natural peanut butter'
        },
        {
          foodId: 'honey',
          amount: 2,
          text: '2 tbsp honey'
        },
        {
          foodId: 'flaxseed-ground',
          amount: 1,
          text: '2 tbsp ground flaxseed'
        },
        {
          foodId: 'dark-chocolate-chips',
          amount: 2,
          text: '2 tbsp dark chocolate chips'
        },
        {
          foodId: 'vanilla-extract',
          amount: 1,
          text: '1 tsp vanilla extract'
        }
      ],
      steps: [
        'Stir all the ingredients together in a bowl until evenly combined.',
        'Chill the mixture for 15 minutes to make it easier to shape.',
        'Roll into 12 balls with damp hands.',
        'Store in the fridge for up to a week.'
      ],
      perServing: {
        kcal: 93,
        protein: 2.8,
        carbs: 11.4,
        fat: 4.3
      }
    },
    {
      id: 'cottage-cheese-berry-bowl',
      name: 'Cottage Cheese Berry Bowl',
      category: 'snack',
      prepMin: 3,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'cottage-cheese-low-fat',
          amount: 1,
          text: '1/2 cup low-fat cottage cheese'
        },
        {
          foodId: 'raspberries',
          amount: 0.5,
          text: '1/2 cup raspberries'
        },
        {
          foodId: 'pumpkin-seeds',
          amount: 0.25,
          text: '1 tbsp pumpkin seeds'
        },
        {
          foodId: 'honey',
          amount: 0.25,
          text: '1 tsp honey'
        }
      ],
      steps: [
        'Spoon the cottage cheese into a bowl.',
        'Top with raspberries and pumpkin seeds.',
        'Drizzle with honey.'
      ],
      perServing: {
        kcal: 169,
        protein: 16.9,
        carbs: 15.5,
        fat: 5.1
      }
    },
    {
      id: 'veggie-sticks-with-greek-yogurt-dip',
      name: 'Veggie Sticks with Greek Yogurt Dip',
      category: 'snack',
      prepMin: 10,
      cookMin: 0,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 1,
          text: '1 container (170 g) plain Greek yogurt'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp chopped dill and chives'
        },
        {
          foodId: 'garlic',
          amount: 1,
          text: '1 clove garlic, grated'
        },
        {
          foodId: 'lemon-juice',
          amount: 1,
          text: '1 tbsp lemon juice'
        },
        {
          foodId: 'baby-carrots',
          amount: 2,
          text: '20 baby carrots'
        },
        {
          foodId: 'cucumber',
          amount: 1,
          text: '1 cucumber, cut into sticks'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, sliced'
        }
      ],
      steps: [
        'Stir the yogurt, herbs, garlic and lemon juice together with a pinch of salt.',
        'Let the dip sit 10 minutes for the flavors to blend.',
        'Arrange the vegetables around the dip and serve.'
      ],
      perServing: {
        kcal: 59,
        protein: 5.3,
        carbs: 9.1,
        fat: 0.4
      }
    },
    {
      id: 'apple-almond-butter-crunch-slices',
      name: 'Apple Almond Butter Crunch Slices',
      category: 'snack',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'apple',
          amount: 1,
          text: '1 medium apple'
        },
        {
          foodId: 'almond-butter',
          amount: 0.5,
          text: '1 tbsp almond butter'
        },
        {
          foodId: 'granola',
          amount: 0.25,
          text: '2 tbsp granola'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 0.25,
          text: 'Pinch of cinnamon'
        }
      ],
      steps: [
        'Core the apple and slice it into thick rounds.',
        'Spread each round with a thin layer of almond butter.',
        'Sprinkle with granola and cinnamon.'
      ],
      perServing: {
        kcal: 269,
        protein: 5.9,
        carbs: 36.7,
        fat: 13.1
      }
    },
    {
      id: 'hard-boiled-egg-snack-box',
      name: 'Hard-Boiled Egg Snack Box',
      category: 'snack',
      prepMin: 5,
      cookMin: 12,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'vegetarian',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'hard-boiled-egg',
          amount: 2,
          text: '2 hard-boiled eggs'
        },
        {
          foodId: 'cheddar-cheese',
          amount: 0.5,
          text: '1/2 oz cheddar cubes'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 0.5,
          text: '1/2 cup cherry tomatoes'
        },
        {
          foodId: 'almonds',
          amount: 0.5,
          text: '14 almonds'
        },
        {
          foodId: 'grapes',
          amount: 0.33,
          text: '1/3 cup grapes'
        }
      ],
      steps: [
        'Boil the eggs for 10 to 12 minutes, then cool in ice water and peel.',
        'Pack the eggs, cheese, tomatoes, almonds and grapes into a divided container.',
        'Keep chilled until ready to eat.'
      ],
      perServing: {
        kcal: 343,
        protein: 20.1,
        carbs: 16.4,
        fat: 22.6
      }
    },
    {
      id: 'edamame-with-chili-salt',
      name: 'Edamame with Chili Salt',
      category: 'snack',
      prepMin: 2,
      cookMin: 5,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-protein',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'edamame-in-pods',
          amount: 2,
          text: '2 cups edamame in pods'
        },
        {
          foodId: 'salt',
          amount: 0.5,
          text: 'Pinch of flaky salt'
        },
        {
          foodId: 'chili-powder',
          amount: 0.5,
          text: '1/2 tsp chili flakes or powder'
        },
        {
          foodId: 'lime',
          amount: 0.5,
          text: '1/2 lime'
        }
      ],
      steps: [
        'Boil or steam the edamame for 4 to 5 minutes.',
        'Drain and toss with the salt and chili.',
        'Squeeze the lime over and serve warm.'
      ],
      perServing: {
        kcal: 127,
        protein: 11.2,
        carbs: 11.1,
        fat: 5.1
      }
    },
    {
      id: 'tuna-cucumber-bites',
      name: 'Tuna Cucumber Bites',
      category: 'snack',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'low-carb',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'tuna-canned-in-water',
          amount: 0.5,
          text: '1/2 can tuna, drained'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 0.3,
          text: '3 tbsp plain Greek yogurt'
        },
        {
          foodId: 'dijon-mustard',
          amount: 1,
          text: '1 tsp Dijon mustard'
        },
        {
          foodId: 'cucumber',
          amount: 1.5,
          text: '1 large cucumber, sliced into rounds'
        },
        {
          foodId: 'black-pepper',
          amount: 0.25,
          text: 'Black pepper'
        }
      ],
      steps: [
        'Mix the tuna, yogurt and mustard until creamy.',
        'Arrange the cucumber rounds on a plate.',
        'Top each round with a small spoonful of tuna mix and a crack of pepper.'
      ],
      perServing: {
        kcal: 73,
        protein: 12.4,
        carbs: 4.5,
        fat: 0.6
      }
    },
    {
      id: 'chocolate-peanut-butter-recovery-shake',
      name: 'Chocolate Peanut Butter Recovery Shake',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'quick',
        'post-workout'
      ],
      ingredients: [
        {
          foodId: 'milk-skim',
          amount: 1,
          text: '1 cup skim milk'
        },
        {
          foodId: 'whey-protein-powder',
          amount: 1,
          text: '1 scoop chocolate whey protein'
        },
        {
          foodId: 'frozen-banana-slices',
          amount: 1,
          text: '1/2 cup frozen banana'
        },
        {
          foodId: 'powdered-peanut-butter',
          amount: 1,
          text: '2 tbsp powdered peanut butter'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 1,
          text: '1 tbsp cocoa powder'
        }
      ],
      steps: [
        'Add the milk to the blender first.',
        'Add the remaining ingredients and a few ice cubes.',
        'Blend on high until thick and smooth, about 45 seconds.'
      ],
      perServing: {
        kcal: 332,
        protein: 40.1,
        carbs: 39.3,
        fat: 4.2
      }
    },
    {
      id: 'green-glow-smoothie',
      name: 'Green Glow Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'baby-spinach',
          amount: 0.5,
          text: '1 cup baby spinach'
        },
        {
          foodId: 'pineapple',
          amount: 0.5,
          text: '1/2 cup frozen pineapple'
        },
        {
          foodId: 'frozen-banana-slices',
          amount: 1,
          text: '1/2 cup frozen banana'
        },
        {
          foodId: 'almond-milk-unsweetened',
          amount: 1,
          text: '1 cup unsweetened almond milk'
        },
        {
          foodId: 'hemp-seeds',
          amount: 0.5,
          text: '1 1/2 tbsp hemp seeds'
        },
        {
          foodId: 'fresh-ginger',
          amount: 1,
          text: '1 tsp grated ginger'
        }
      ],
      steps: [
        'Blend the spinach with the almond milk first until no leaves remain.',
        'Add the frozen fruit, hemp seeds and ginger.',
        'Blend until creamy and drink immediately.'
      ],
      perServing: {
        kcal: 230,
        protein: 7.9,
        carbs: 31.6,
        fat: 10.3
      }
    },
    {
      id: 'strawberry-banana-protein-smoothie',
      name: 'Strawberry Banana Protein Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'strawberries',
          amount: 1,
          text: '1 cup strawberries'
        },
        {
          foodId: 'banana',
          amount: 0.5,
          text: '1/2 banana'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 0.5,
          text: '1/2 container plain Greek yogurt'
        },
        {
          foodId: 'whey-protein-powder',
          amount: 1,
          text: '1 scoop vanilla whey protein'
        },
        {
          foodId: 'milk-1',
          amount: 0.75,
          text: '3/4 cup 1% milk'
        }
      ],
      steps: [
        'Place everything in a blender with a handful of ice.',
        'Blend until smooth.',
        'Pour into a tall glass and serve.'
      ],
      perServing: {
        kcal: 348,
        protein: 40.4,
        carbs: 40.4,
        fat: 4.4
      }
    },
    {
      id: 'blueberry-oat-breakfast-smoothie',
      name: 'Blueberry Oat Breakfast Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'high-fiber',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'blueberries',
          amount: 1,
          text: '1 cup frozen blueberries'
        },
        {
          foodId: 'rolled-oats-dry',
          amount: 0.5,
          text: '1/4 cup rolled oats'
        },
        {
          foodId: 'plain-yogurt-low-fat',
          amount: 0.5,
          text: '1/2 cup low-fat yogurt'
        },
        {
          foodId: 'milk-skim',
          amount: 0.75,
          text: '3/4 cup skim milk'
        },
        {
          foodId: 'flaxseed-ground',
          amount: 1,
          text: '2 tbsp ground flaxseed'
        },
        {
          foodId: 'honey',
          amount: 0.5,
          text: '1/2 tbsp honey'
        }
      ],
      steps: [
        'Blend the oats with the milk for 20 seconds to break them down.',
        'Add the blueberries, yogurt, flaxseed and honey.',
        'Blend until thick and smooth.'
      ],
      perServing: {
        kcal: 405,
        protein: 18.9,
        carbs: 65.3,
        fat: 9.7
      }
    },
    {
      id: 'mango-turmeric-sunrise-smoothie',
      name: 'Mango Turmeric Sunrise Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'mango',
          amount: 1,
          text: '1 cup frozen mango'
        },
        {
          foodId: 'coconut-water',
          amount: 1,
          text: '1 cup coconut water'
        },
        {
          foodId: 'turmeric-ground',
          amount: 0.33,
          text: '1/4 tsp turmeric'
        },
        {
          foodId: 'lime-juice',
          amount: 1,
          text: '1 tbsp lime juice'
        },
        {
          foodId: 'chia-seeds',
          amount: 0.5,
          text: '1 tbsp chia seeds'
        }
      ],
      steps: [
        'Add the coconut water, mango, turmeric and lime juice to a blender.',
        'Blend until silky.',
        'Stir in the chia seeds and let sit 2 minutes before drinking.'
      ],
      perServing: {
        kcal: 210,
        protein: 5.3,
        carbs: 40.6,
        fat: 4.8
      }
    },
    {
      id: 'mocha-coffee-protein-smoothie',
      name: 'Mocha Coffee Protein Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'vegetarian',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'cold-brew-coffee',
          amount: 0.5,
          text: '1 cup cold brew coffee'
        },
        {
          foodId: 'milk-skim',
          amount: 0.5,
          text: '1/2 cup skim milk'
        },
        {
          foodId: 'casein-protein-powder',
          amount: 1,
          text: '1 scoop chocolate casein protein'
        },
        {
          foodId: 'frozen-banana-slices',
          amount: 1,
          text: '1/2 cup frozen banana'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 1,
          text: '1 tbsp cocoa powder'
        }
      ],
      steps: [
        'Pour the coffee and milk into the blender.',
        'Add the protein, banana, cocoa and a handful of ice.',
        'Blend until frothy.'
      ],
      perServing: {
        kcal: 243,
        protein: 30.2,
        carbs: 29.2,
        fat: 2.1
      }
    },
    {
      id: 'tropical-kefir-smoothie',
      name: 'Tropical Kefir Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'gut-health',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'kefir-plain-low-fat',
          amount: 1,
          text: '1 cup plain kefir'
        },
        {
          foodId: 'pineapple',
          amount: 0.5,
          text: '1/2 cup pineapple'
        },
        {
          foodId: 'mango',
          amount: 0.5,
          text: '1/2 cup mango'
        },
        {
          foodId: 'coconut-flakes-unsweetened',
          amount: 0.5,
          text: '2 tbsp unsweetened coconut'
        }
      ],
      steps: [
        'Combine everything in a blender with a few ice cubes.',
        'Blend until smooth and serve cold.'
      ],
      perServing: {
        kcal: 260,
        protein: 11,
        carbs: 37.3,
        fat: 9.3
      }
    },
    {
      id: 'peanut-butter-jelly-smoothie',
      name: 'Peanut Butter Jelly Smoothie',
      category: 'smoothie',
      prepMin: 5,
      cookMin: 0,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'high-protein',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'frozen-mixed-berries',
          amount: 1,
          text: '1 cup frozen mixed berries'
        },
        {
          foodId: 'natural-peanut-butter',
          amount: 0.5,
          text: '1 tbsp natural peanut butter'
        },
        {
          foodId: 'greek-yogurt-plain-nonfat',
          amount: 0.5,
          text: '1/2 container plain Greek yogurt'
        },
        {
          foodId: 'milk-skim',
          amount: 1,
          text: '1 cup skim milk'
        }
      ],
      steps: [
        'Add the milk, yogurt and peanut butter to a blender.',
        'Add the berries on top.',
        'Blend until smooth, adding water if it is too thick.'
      ],
      perServing: {
        kcal: 298,
        protein: 22,
        carbs: 35.3,
        fat: 9
      }
    },
    {
      id: 'dark-chocolate-avocado-mousse',
      name: 'Dark Chocolate Avocado Mousse',
      category: 'dessert',
      prepMin: 10,
      cookMin: 0,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'dairy-free'
      ],
      ingredients: [
        {
          foodId: 'avocado',
          amount: 3,
          text: '1 1/2 ripe avocados'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 4,
          text: '1/4 cup cocoa powder'
        },
        {
          foodId: 'maple-syrup',
          amount: 3,
          text: '3 tbsp maple syrup'
        },
        {
          foodId: 'almond-milk-unsweetened',
          amount: 0.25,
          text: '1/4 cup almond milk'
        },
        {
          foodId: 'vanilla-extract',
          amount: 1,
          text: '1 tsp vanilla extract'
        },
        {
          foodId: 'raspberries',
          amount: 0.5,
          text: '1/2 cup raspberries, to serve'
        }
      ],
      steps: [
        'Scoop the avocado flesh into a food processor.',
        'Add the cocoa, maple syrup, almond milk and vanilla and blend until completely smooth.',
        'Taste and adjust sweetness.',
        'Chill 30 minutes, then serve topped with raspberries.'
      ],
      perServing: {
        kcal: 184,
        protein: 2.8,
        carbs: 21.5,
        fat: 12
      }
    },
    {
      id: 'baked-cinnamon-apples',
      name: 'Baked Cinnamon Apples',
      category: 'dessert',
      prepMin: 10,
      cookMin: 30,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free'
      ],
      ingredients: [
        {
          foodId: 'apple',
          amount: 4,
          text: '4 apples, cored'
        },
        {
          foodId: 'rolled-oats-dry',
          amount: 1,
          text: '1/2 cup rolled oats'
        },
        {
          foodId: 'walnuts',
          amount: 1,
          text: '1/4 cup chopped walnuts'
        },
        {
          foodId: 'maple-syrup',
          amount: 2,
          text: '2 tbsp maple syrup'
        },
        {
          foodId: 'butter-unsalted',
          amount: 1,
          text: '1 tbsp butter, melted'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 1,
          text: '1 tsp cinnamon'
        }
      ],
      steps: [
        'Heat the oven to 180°C (350°F).',
        'Mix the oats, walnuts, maple syrup, butter and cinnamon.',
        'Stand the apples in a baking dish and stuff the centers with the oat mixture.',
        'Add a little water to the dish and bake 25 to 30 minutes until tender.'
      ],
      perServing: {
        kcal: 232,
        protein: 2.9,
        carbs: 40,
        fat: 8.4
      }
    },
    {
      id: 'greek-yogurt-berry-bark',
      name: 'Greek Yogurt Berry Bark',
      category: 'dessert',
      prepMin: 10,
      cookMin: 0,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'high-protein',
        'make-ahead'
      ],
      ingredients: [
        {
          foodId: 'greek-yogurt-plain-2',
          amount: 2,
          text: '2 containers plain 2% Greek yogurt'
        },
        {
          foodId: 'honey',
          amount: 1.5,
          text: '1 1/2 tbsp honey'
        },
        {
          foodId: 'strawberries',
          amount: 0.5,
          text: '1/2 cup sliced strawberries'
        },
        {
          foodId: 'blueberries',
          amount: 0.5,
          text: '1/2 cup blueberries'
        },
        {
          foodId: 'dark-chocolate-chips',
          amount: 1,
          text: '1 tbsp dark chocolate chips'
        }
      ],
      steps: [
        'Line a small tray with parchment paper.',
        'Stir the honey into the yogurt and spread it about 1 cm thick.',
        'Scatter the berries and chocolate chips over the top.',
        'Freeze at least 3 hours, then break into pieces. Keep frozen.'
      ],
      perServing: {
        kcal: 80,
        protein: 6,
        carbs: 10.8,
        fat: 1.9
      }
    },
    {
      id: 'protein-brownie-bites',
      name: 'Protein Brownie Bites',
      category: 'dessert',
      prepMin: 15,
      cookMin: 18,
      servings: 12,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'vegetarian'
      ],
      ingredients: [
        {
          foodId: 'oat-flour',
          amount: 2,
          text: '1/2 cup oat flour'
        },
        {
          foodId: 'whey-protein-powder',
          amount: 2,
          text: '2 scoops chocolate whey protein'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 4,
          text: '1/4 cup cocoa powder'
        },
        {
          foodId: 'applesauce-unsweetened',
          amount: 1,
          text: '1/2 cup unsweetened applesauce'
        },
        {
          foodId: 'egg-large',
          amount: 2,
          text: '2 large eggs'
        },
        {
          foodId: 'maple-syrup',
          amount: 3,
          text: '3 tbsp maple syrup'
        },
        {
          foodId: 'baking-powder',
          amount: 0.5,
          text: '1/2 tsp baking powder'
        },
        {
          foodId: 'dark-chocolate-chips',
          amount: 2,
          text: '2 tbsp dark chocolate chips'
        }
      ],
      steps: [
        'Heat the oven to 175°C (350°F) and grease a mini muffin tin.',
        'Whisk the eggs, applesauce and maple syrup.',
        'Fold in the oat flour, protein, cocoa and baking powder until just combined.',
        'Spoon into 12 cups and press a few chocolate chips into each.',
        'Bake 15 to 18 minutes; they should still be slightly soft in the middle.'
      ],
      perServing: {
        kcal: 82,
        protein: 6.2,
        carbs: 10.5,
        fat: 2.3
      }
    },
    {
      id: 'frozen-banana-nice-cream',
      name: 'Frozen Banana Nice Cream',
      category: 'dessert',
      prepMin: 5,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'frozen-banana-slices',
          amount: 4,
          text: '2 cups frozen banana slices'
        },
        {
          foodId: 'almond-milk-unsweetened',
          amount: 0.25,
          text: '1/4 cup almond milk'
        },
        {
          foodId: 'vanilla-extract',
          amount: 0.5,
          text: '1/2 tsp vanilla'
        },
        {
          foodId: 'almond-butter',
          amount: 0.5,
          text: '1 tbsp almond butter'
        }
      ],
      steps: [
        'Let the bananas sit at room temperature for 5 minutes.',
        'Blend with the almond milk and vanilla, scraping down often, until it looks like soft serve.',
        'Swirl in the almond butter and serve immediately or freeze 1 hour for a firmer scoop.'
      ],
      perServing: {
        kcal: 190,
        protein: 3.4,
        carbs: 35.8,
        fat: 5.4
      }
    },
    {
      id: 'peach-oat-crumble',
      name: 'Peach Oat Crumble',
      category: 'dessert',
      prepMin: 15,
      cookMin: 30,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'vegetarian'
      ],
      ingredients: [
        {
          foodId: 'peaches-canned-in-juice',
          amount: 6,
          text: '3 cups sliced peaches, drained'
        },
        {
          foodId: 'rolled-oats-dry',
          amount: 2,
          text: '1 cup rolled oats'
        },
        {
          foodId: 'almond-flour',
          amount: 1,
          text: '1/4 cup almond flour'
        },
        {
          foodId: 'butter-unsalted',
          amount: 2,
          text: '2 tbsp butter, melted'
        },
        {
          foodId: 'brown-sugar',
          amount: 4,
          text: '4 tsp brown sugar'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 1,
          text: '1 tsp cinnamon'
        }
      ],
      steps: [
        'Heat the oven to 190°C (375°F).',
        'Spread the peaches in a baking dish and dust with half the cinnamon.',
        'Rub together the oats, almond flour, butter, sugar and remaining cinnamon.',
        'Scatter the topping over the fruit and bake 25 to 30 minutes until golden.'
      ],
      perServing: {
        kcal: 178,
        protein: 3.5,
        carbs: 27.7,
        fat: 7
      }
    },
    {
      id: 'chocolate-chia-pudding',
      name: 'Chocolate Chia Pudding',
      category: 'dessert',
      prepMin: 10,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'make-ahead'
      ],
      ingredients: [
        {
          foodId: 'chia-seeds',
          amount: 2,
          text: '1/4 cup chia seeds'
        },
        {
          foodId: 'milk-1',
          amount: 1,
          text: '1 cup 1% milk'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 2,
          text: '2 tbsp cocoa powder'
        },
        {
          foodId: 'maple-syrup',
          amount: 1,
          text: '1 tbsp maple syrup'
        },
        {
          foodId: 'vanilla-extract',
          amount: 0.5,
          text: '1/2 tsp vanilla'
        }
      ],
      steps: [
        'Whisk the cocoa, maple syrup and vanilla into the milk until smooth.',
        'Stir in the chia seeds and wait 5 minutes, then stir again.',
        'Refrigerate at least 4 hours before serving.'
      ],
      perServing: {
        kcal: 209,
        protein: 9.1,
        carbs: 26,
        fat: 9.3
      }
    },
    {
      id: 'ricotta-honey-fruit-cups',
      name: 'Ricotta Honey Fruit Cups',
      category: 'dessert',
      prepMin: 5,
      cookMin: 0,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'ricotta-part-skim',
          amount: 1,
          text: '1/2 cup part-skim ricotta'
        },
        {
          foodId: 'honey',
          amount: 1,
          text: '1 tbsp honey'
        },
        {
          foodId: 'figs-fresh',
          amount: 2,
          text: '2 fresh figs, quartered'
        },
        {
          foodId: 'pistachios',
          amount: 0.5,
          text: '1/2 oz chopped pistachios'
        }
      ],
      steps: [
        'Whip the ricotta with half the honey until light.',
        'Divide between two small bowls.',
        'Top with figs and pistachios and drizzle with the remaining honey.'
      ],
      perServing: {
        kcal: 194,
        protein: 8.9,
        carbs: 23.4,
        fat: 8.3
      }
    },
    {
      id: 'chicken-rice-broccoli-prep-boxes',
      name: 'Chicken Rice Broccoli Prep Boxes',
      category: 'meal-prep',
      prepMin: 15,
      cookMin: 30,
      servings: 5,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'chicken-breast-raw',
          amount: 8,
          text: '800 g chicken breast'
        },
        {
          foodId: 'brown-rice-dry',
          amount: 5,
          text: '1 1/4 cups dry brown rice'
        },
        {
          foodId: 'broccoli-raw',
          amount: 5,
          text: '5 cups broccoli florets'
        },
        {
          foodId: 'olive-oil',
          amount: 2,
          text: '2 tbsp olive oil'
        },
        {
          foodId: 'garlic-powder',
          amount: 2,
          text: '2 tsp garlic powder'
        },
        {
          foodId: 'paprika',
          amount: 2,
          text: '2 tsp paprika'
        },
        {
          foodId: 'lemon',
          amount: 1,
          text: '1 lemon'
        }
      ],
      steps: [
        'Cook the rice according to the package directions.',
        'Season the chicken with oil, garlic powder, paprika and salt and bake at 200°C (400°F) for 20 to 22 minutes.',
        'Roast or steam the broccoli until just tender.',
        'Slice the chicken and divide the chicken, rice and broccoli among five containers.',
        'Add a lemon wedge to each box and refrigerate up to 4 days.'
      ],
      perServing: {
        kcal: 458,
        protein: 42.7,
        carbs: 45.4,
        fat: 11.4
      }
    },
    {
      id: 'turkey-sweet-potato-skillet',
      name: 'Turkey Sweet Potato Skillet',
      category: 'meal-prep',
      prepMin: 10,
      cookMin: 25,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'ground-turkey-93-lean-raw',
          amount: 4,
          text: '1 lb lean ground turkey'
        },
        {
          foodId: 'sweet-potato-baked',
          amount: 3,
          text: '3 medium sweet potatoes, cubed'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, diced'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'baby-spinach',
          amount: 1,
          text: '2 cups baby spinach'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'chili-powder',
          amount: 1,
          text: '1 tsp chili powder'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        }
      ],
      steps: [
        'Cook the sweet potato in the oil, covered, over medium heat for 10 minutes.',
        'Add the turkey, onion, pepper and spices and cook, breaking up the meat, until browned.',
        'Stir in the spinach until wilted.',
        'Divide into four containers once cooled slightly.'
      ],
      perServing: {
        kcal: 305,
        protein: 24,
        carbs: 23.2,
        fat: 12.9
      }
    },
    {
      id: 'greek-chicken-grain-bowls',
      name: 'Greek Chicken Grain Bowls',
      category: 'meal-prep',
      prepMin: 20,
      cookMin: 25,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'high-protein',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'chicken-thigh-skinless-raw',
          amount: 6,
          text: '600 g boneless skinless chicken thighs'
        },
        {
          foodId: 'farro-cooked',
          amount: 3,
          text: '3 cups cooked farro'
        },
        {
          foodId: 'cucumber',
          amount: 1,
          text: '1 cup diced cucumber'
        },
        {
          foodId: 'cherry-tomatoes',
          amount: 1,
          text: '1 cup cherry tomatoes'
        },
        {
          foodId: 'red-onion',
          amount: 0.5,
          text: '1/4 cup diced red onion'
        },
        {
          foodId: 'feta-cheese',
          amount: 2,
          text: '2 oz crumbled feta'
        },
        {
          foodId: 'tzatziki',
          amount: 4,
          text: '1/2 cup tzatziki'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'lemon-juice',
          amount: 2,
          text: '2 tbsp lemon juice'
        },
        {
          foodId: 'italian-seasoning',
          amount: 2,
          text: '2 tsp dried oregano'
        }
      ],
      steps: [
        'Marinate the chicken in oil, lemon juice, oregano and salt for at least 15 minutes.',
        'Grill or pan-sear 5 to 6 minutes per side until cooked through, then slice.',
        'Divide the farro among four containers.',
        'Add chicken, cucumber, tomatoes, onion and feta.',
        'Pack the tzatziki separately and add just before eating.'
      ],
      perServing: {
        kcal: 462,
        protein: 39.8,
        carbs: 40.1,
        fat: 15.8
      }
    },
    {
      id: 'big-batch-vegetable-lentil-stew',
      name: 'Big Batch Vegetable Lentil Stew',
      category: 'meal-prep',
      prepMin: 15,
      cookMin: 40,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'vegan',
        'gluten-free',
        'high-fiber',
        'meal-prep',
        'freezer-friendly'
      ],
      ingredients: [
        {
          foodId: 'lentils-dry',
          amount: 6,
          text: '1 1/2 cups dry brown lentils'
        },
        {
          foodId: 'crushed-tomatoes',
          amount: 4,
          text: '2 cups crushed tomatoes'
        },
        {
          foodId: 'vegetable-broth',
          amount: 5,
          text: '5 cups vegetable broth'
        },
        {
          foodId: 'carrot',
          amount: 3,
          text: '3 carrots, sliced'
        },
        {
          foodId: 'celery',
          amount: 2,
          text: '2 stalks celery, sliced'
        },
        {
          foodId: 'potato-baked',
          amount: 1,
          text: '1 large potato, cubed'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'kale-raw',
          amount: 3,
          text: '3 cups chopped kale'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'paprika',
          amount: 2,
          text: '2 tsp smoked paprika'
        }
      ],
      steps: [
        'Saute the onion, carrot and celery in the oil for 6 to 8 minutes.',
        'Add the paprika, lentils, potato, tomatoes and broth.',
        'Simmer 30 to 35 minutes until the lentils and potatoes are tender.',
        'Stir in the kale and cook 3 more minutes.',
        'Cool and portion; freezes well for up to 3 months.'
      ],
      perServing: {
        kcal: 284,
        protein: 15.5,
        carbs: 50.7,
        fat: 3.3
      }
    },
    {
      id: 'egg-roll-in-a-bowl',
      name: 'Egg Roll in a Bowl',
      category: 'meal-prep',
      prepMin: 10,
      cookMin: 15,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'low-carb',
        'dairy-free',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'ground-turkey-93-lean-raw',
          amount: 4,
          text: '1 lb lean ground turkey'
        },
        {
          foodId: 'cabbage-green',
          amount: 5,
          text: '5 cups shredded cabbage'
        },
        {
          foodId: 'carrot',
          amount: 2,
          text: '2 carrots, shredded'
        },
        {
          foodId: 'tamari',
          amount: 3,
          text: '3 tbsp tamari'
        },
        {
          foodId: 'sesame-oil',
          amount: 1,
          text: '1 tbsp sesame oil'
        },
        {
          foodId: 'garlic',
          amount: 3,
          text: '3 cloves garlic, minced'
        },
        {
          foodId: 'fresh-ginger',
          amount: 2,
          text: '2 tsp grated ginger'
        },
        {
          foodId: 'green-onions',
          amount: 1,
          text: '1/4 cup sliced green onions'
        },
        {
          foodId: 'sriracha',
          amount: 1,
          text: '1 tsp sriracha'
        }
      ],
      steps: [
        'Brown the turkey in the sesame oil in a large skillet.',
        'Add the garlic and ginger and cook 1 minute.',
        'Add the cabbage, carrot and tamari and stir-fry until the cabbage is just tender.',
        'Finish with green onions and sriracha and divide into containers.'
      ],
      perServing: {
        kcal: 256,
        protein: 24.4,
        carbs: 11.9,
        fat: 12.6
      }
    },
    {
      id: 'baked-tofu-peanut-noodle-jars',
      name: 'Baked Tofu Peanut Noodle Jars',
      category: 'meal-prep',
      prepMin: 20,
      cookMin: 25,
      servings: 4,
      difficulty: 'medium',
      tags: [
        'vegan',
        'dairy-free',
        'high-protein',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'tofu-firm',
          amount: 4,
          text: '400 g firm tofu, cubed'
        },
        {
          foodId: 'soba-noodles-cooked',
          amount: 4,
          text: '4 cups cooked soba noodles'
        },
        {
          foodId: 'peanut-sauce',
          amount: 4,
          text: '1/2 cup peanut sauce'
        },
        {
          foodId: 'red-cabbage',
          amount: 1,
          text: '1 cup shredded red cabbage'
        },
        {
          foodId: 'carrot',
          amount: 2,
          text: '2 carrots, shredded'
        },
        {
          foodId: 'edamame-shelled',
          amount: 1,
          text: '1 cup shelled edamame'
        },
        {
          foodId: 'low-sodium-soy-sauce',
          amount: 1,
          text: '1 tbsp low-sodium soy sauce'
        },
        {
          foodId: 'peanuts-dry-roasted',
          amount: 1,
          text: '1 oz chopped peanuts'
        }
      ],
      steps: [
        'Toss the tofu with soy sauce and bake at 200°C (400°F) for 25 minutes, turning once.',
        'Spoon peanut sauce into the bottom of four large jars.',
        'Layer noodles, edamame, carrot, cabbage and tofu on top.',
        'Sprinkle with peanuts, seal and refrigerate. Shake into a bowl to eat.'
      ],
      perServing: {
        kcal: 457,
        protein: 33.3,
        carbs: 42.9,
        fat: 20.4
      }
    },
    {
      id: 'slow-cooker-salsa-chicken',
      name: 'Slow Cooker Salsa Chicken',
      category: 'meal-prep',
      prepMin: 5,
      cookMin: 240,
      servings: 6,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'low-carb',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'chicken-breast-raw',
          amount: 9,
          text: '900 g chicken breast'
        },
        {
          foodId: 'salsa',
          amount: 8,
          text: '1 cup salsa'
        },
        {
          foodId: 'taco-seasoning',
          amount: 1,
          text: '2 tsp taco seasoning'
        },
        {
          foodId: 'black-beans-canned-drained',
          amount: 2,
          text: '1 cup black beans, rinsed'
        },
        {
          foodId: 'corn-kernels-frozen',
          amount: 2,
          text: '1 cup corn kernels'
        },
        {
          foodId: 'lime-juice',
          amount: 1,
          text: '1 tbsp lime juice'
        }
      ],
      steps: [
        'Place the chicken in the slow cooker and sprinkle with taco seasoning.',
        'Pour the salsa over and cook on low for 4 hours.',
        'Shred the chicken with two forks right in the pot.',
        'Stir in the beans, corn and lime juice and cook 15 minutes more.',
        'Use in bowls, wraps or salads throughout the week.'
      ],
      perServing: {
        kcal: 259,
        protein: 37.8,
        carbs: 15.5,
        fat: 4.2
      }
    },
    {
      id: 'overnight-steel-cut-oats-jars',
      name: 'Overnight Steel-Cut Oats Jars',
      category: 'meal-prep',
      prepMin: 5,
      cookMin: 25,
      servings: 4,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'high-fiber',
        'meal-prep'
      ],
      ingredients: [
        {
          foodId: 'steel-cut-oats-dry',
          amount: 4,
          text: '1 cup steel-cut oats'
        },
        {
          foodId: 'milk-2',
          amount: 2,
          text: '2 cups 2% milk'
        },
        {
          foodId: 'apple',
          amount: 1,
          text: '1 apple, diced'
        },
        {
          foodId: 'walnuts',
          amount: 1,
          text: '1 oz chopped walnuts'
        },
        {
          foodId: 'maple-syrup',
          amount: 2,
          text: '2 tbsp maple syrup'
        },
        {
          foodId: 'cinnamon-ground',
          amount: 1,
          text: '1 tsp cinnamon'
        }
      ],
      steps: [
        'Bring the milk and 2 cups of water to a boil, add the oats and simmer 20 to 25 minutes.',
        'Stir in the apple, cinnamon and maple syrup.',
        'Divide into four jars and top with walnuts.',
        'Refrigerate up to 5 days; reheat with a splash of milk.'
      ],
      perServing: {
        kcal: 309,
        protein: 10.3,
        carbs: 47.3,
        fat: 9.6
      }
    },
    {
      id: 'shakshuka-with-chickpeas',
      name: 'Shakshuka with Chickpeas',
      category: 'breakfast',
      prepMin: 10,
      cookMin: 20,
      servings: 3,
      difficulty: 'medium',
      tags: [
        'vegetarian',
        'gluten-free',
        'high-protein'
      ],
      ingredients: [
        {
          foodId: 'egg-large',
          amount: 6,
          text: '6 large eggs'
        },
        {
          foodId: 'crushed-tomatoes',
          amount: 3,
          text: '1 1/2 cups crushed tomatoes'
        },
        {
          foodId: 'chickpeas-canned-drained',
          amount: 2,
          text: '1 cup chickpeas, rinsed'
        },
        {
          foodId: 'bell-pepper-red',
          amount: 1,
          text: '1 red bell pepper, diced'
        },
        {
          foodId: 'onion',
          amount: 1,
          text: '1 onion, diced'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'cumin-ground',
          amount: 1,
          text: '1 tsp ground cumin'
        },
        {
          foodId: 'paprika',
          amount: 1,
          text: '1 tsp paprika'
        },
        {
          foodId: 'feta-cheese',
          amount: 1,
          text: '1 oz crumbled feta'
        }
      ],
      steps: [
        'Soften the onion and pepper in the oil in a wide skillet for 6 minutes.',
        'Add the cumin and paprika, then the tomatoes and chickpeas; simmer 8 minutes.',
        'Make six wells and crack an egg into each.',
        'Cover and cook 5 to 7 minutes until the whites are set.',
        'Crumble feta on top and serve from the pan.'
      ],
      perServing: {
        kcal: 372,
        protein: 21.8,
        carbs: 31.8,
        fat: 18.5
      }
    },
    {
      id: 'grilled-halloumi-watermelon-salad',
      name: 'Grilled Halloumi Watermelon Salad',
      category: 'lunch',
      prepMin: 10,
      cookMin: 5,
      servings: 2,
      difficulty: 'easy',
      tags: [
        'vegetarian',
        'gluten-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'halloumi',
          amount: 3,
          text: '3 oz halloumi, sliced'
        },
        {
          foodId: 'watermelon',
          amount: 2,
          text: '2 cups cubed watermelon'
        },
        {
          foodId: 'arugula',
          amount: 2,
          text: '2 cups arugula'
        },
        {
          foodId: 'cucumber',
          amount: 0.5,
          text: '1/2 cup sliced cucumber'
        },
        {
          foodId: 'olive-oil',
          amount: 0.5,
          text: '1/2 tbsp olive oil'
        },
        {
          foodId: 'lime-juice',
          amount: 1,
          text: '1 tbsp lime juice'
        },
        {
          foodId: 'fresh-herbs-mixed',
          amount: 1,
          text: '2 tbsp torn mint'
        }
      ],
      steps: [
        'Grill or pan-fry the halloumi 1 to 2 minutes per side until golden.',
        'Arrange the arugula, watermelon and cucumber on plates.',
        'Top with the warm halloumi.',
        'Drizzle with oil and lime juice and scatter the mint.'
      ],
      perServing: {
        kcal: 223,
        protein: 10.8,
        carbs: 14.8,
        fat: 14.2
      }
    },
    {
      id: 'cajun-shrimp-and-quinoa-skillet',
      name: 'Cajun Shrimp and Quinoa Skillet',
      category: 'dinner',
      prepMin: 10,
      cookMin: 15,
      servings: 3,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'gluten-free',
        'dairy-free',
        'quick'
      ],
      ingredients: [
        {
          foodId: 'shrimp-raw',
          amount: 3,
          text: '12 oz raw shrimp'
        },
        {
          foodId: 'quinoa-cooked',
          amount: 2,
          text: '2 cups cooked quinoa'
        },
        {
          foodId: 'bell-pepper-yellow',
          amount: 1,
          text: '1 yellow bell pepper, diced'
        },
        {
          foodId: 'zucchini',
          amount: 1,
          text: '1 zucchini, diced'
        },
        {
          foodId: 'olive-oil',
          amount: 1,
          text: '1 tbsp olive oil'
        },
        {
          foodId: 'paprika',
          amount: 1,
          text: '1 tsp paprika'
        },
        {
          foodId: 'garlic-powder',
          amount: 0.5,
          text: '1/2 tsp garlic powder'
        },
        {
          foodId: 'chili-powder',
          amount: 0.5,
          text: '1/2 tsp cayenne or chili powder'
        }
      ],
      steps: [
        'Season the shrimp with paprika, garlic powder and chili.',
        'Sear the shrimp in half the oil for 1 to 2 minutes per side; set aside.',
        'Cook the pepper and zucchini in the remaining oil until tender.',
        'Stir in the quinoa and shrimp and heat through.'
      ],
      perServing: {
        kcal: 316,
        protein: 30.1,
        carbs: 33.2,
        fat: 8
      }
    },
    {
      id: 'black-bean-brownies',
      name: 'Black Bean Brownies',
      category: 'dessert',
      prepMin: 10,
      cookMin: 25,
      servings: 12,
      difficulty: 'medium',
      tags: [
        'vegetarian',
        'gluten-free',
        'high-fiber'
      ],
      ingredients: [
        {
          foodId: 'black-beans-canned-drained',
          amount: 3,
          text: '1 1/2 cups black beans, rinsed'
        },
        {
          foodId: 'egg-large',
          amount: 2,
          text: '2 large eggs'
        },
        {
          foodId: 'cocoa-powder-unsweetened',
          amount: 5,
          text: '1/3 cup cocoa powder'
        },
        {
          foodId: 'maple-syrup',
          amount: 4,
          text: '1/4 cup maple syrup'
        },
        {
          foodId: 'coconut-oil',
          amount: 2,
          text: '2 tbsp coconut oil, melted'
        },
        {
          foodId: 'vanilla-extract',
          amount: 1,
          text: '1 tsp vanilla'
        },
        {
          foodId: 'baking-powder',
          amount: 0.5,
          text: '1/2 tsp baking powder'
        },
        {
          foodId: 'dark-chocolate-chips',
          amount: 3,
          text: '3 tbsp dark chocolate chips'
        }
      ],
      steps: [
        'Heat the oven to 175°C (350°F) and line a 20 cm (8 in) square pan.',
        'Blend everything except the chocolate chips until completely smooth.',
        'Stir in most of the chips, pour into the pan and scatter the rest on top.',
        'Bake 22 to 25 minutes, cool fully, then cut into 12 squares.'
      ],
      perServing: {
        kcal: 102,
        protein: 3.6,
        carbs: 13.2,
        fat: 4.4
      }
    },
    {
      id: 'smoked-salmon-bagel-stack',
      name: 'Smoked Salmon Bagel Stack',
      category: 'breakfast',
      prepMin: 5,
      cookMin: 2,
      servings: 1,
      difficulty: 'easy',
      tags: [
        'high-protein',
        'quick',
        'omega-3'
      ],
      ingredients: [
        {
          foodId: 'bagel-whole-wheat',
          amount: 0.5,
          text: '1/2 whole wheat bagel'
        },
        {
          foodId: 'light-cream-cheese',
          amount: 2,
          text: '2 tbsp light cream cheese'
        },
        {
          foodId: 'smoked-salmon',
          amount: 1,
          text: '2 oz smoked salmon'
        },
        {
          foodId: 'red-onion',
          amount: 0.15,
          text: 'A few thin slices red onion'
        },
        {
          foodId: 'capers',
          amount: 0.5,
          text: '1/2 tbsp capers'
        },
        {
          foodId: 'cucumber',
          amount: 0.25,
          text: 'A few cucumber slices'
        }
      ],
      steps: [
        'Toast the bagel half.',
        'Spread with cream cheese.',
        'Layer cucumber, salmon, onion and capers on top.'
      ],
      perServing: {
        kcal: 259,
        protein: 18.7,
        carbs: 28.4,
        fat: 7.8
      }
    }
  ];

  var recipeIndex = null;
  var recipeIndexSize = -1;

  /**
   * Find a built-in recipe by id.
   * @param {string} id
   * @returns {object|null}
   */
  FF.data.recipeById = function (id) {
    var list = FF.data.recipes || [];
    if (!recipeIndex || recipeIndexSize !== list.length) {
      recipeIndex = new Map();
      for (var i = 0; i < list.length; i++) {
        recipeIndex.set(list[i].id, list[i]);
      }
      recipeIndexSize = list.length;
    }
    return recipeIndex.get(id) || null;
  };

  // ------------------------------------------------------------------ tips

  FF.data.tips = [
    {
      id: 'training-1',
      category: 'training',
      text: 'Progressive overload drives results: add a rep, a little weight or an extra set over time.'
    },
    {
      id: 'training-2',
      category: 'training',
      text: 'Warm up with lighter sets of your first lift instead of long static stretching.'
    },
    {
      id: 'training-3',
      category: 'training',
      text: 'Leave one or two reps in reserve on most sets; training to failure every set slows recovery.'
    },
    {
      id: 'training-4',
      category: 'training',
      text: 'Compound lifts like squats, presses and rows give the most return for your time.'
    },
    {
      id: 'training-5',
      category: 'training',
      text: 'Track your workouts. What gets written down tends to improve.'
    },
    {
      id: 'training-6',
      category: 'training',
      text: 'Train each major muscle group at least twice per week for steady progress.'
    },
    {
      id: 'training-7',
      category: 'training',
      text: 'Control the lowering phase of each rep; a slow negative builds strength and control.'
    },
    {
      id: 'training-8',
      category: 'training',
      text: 'Rest two to three minutes between heavy sets so you can keep your form and load.'
    },
    {
      id: 'training-9',
      category: 'training',
      text: 'A brisk 20-minute walk counts. Movement adds up across the whole day.'
    },
    {
      id: 'training-10',
      category: 'training',
      text: 'Change your program only when progress stalls for several weeks, not out of boredom.'
    },
    {
      id: 'training-11',
      category: 'training',
      text: 'Film a set now and then. Seeing your form on video beats guessing from feel.'
    },
    {
      id: 'training-12',
      category: 'training',
      text: 'Mix steady cardio with occasional intervals to build both endurance and power.'
    },
    {
      id: 'training-13',
      category: 'training',
      text: 'Grip strength fades first on pulling days; carries and dead hangs help it catch up.'
    },
    {
      id: 'training-14',
      category: 'training',
      text: 'Keep a deload week every 6 to 8 weeks: same exercises, about half the volume.'
    },
    {
      id: 'training-15',
      category: 'training',
      text: 'Unilateral moves like split squats and single-arm rows expose and fix imbalances.'
    },
    {
      id: 'training-16',
      category: 'training',
      text: 'Brace your core before each heavy rep, as if preparing for a light punch to the stomach.'
    },
    {
      id: 'training-17',
      category: 'training',
      text: 'Shorter workouts done consistently beat perfect workouts done occasionally.'
    },
    {
      id: 'training-18',
      category: 'training',
      text: 'Count your steps for a week to find your baseline, then aim to beat it by 1,000.'
    },
    {
      id: 'nutrition-1',
      category: 'nutrition',
      text: 'Build every meal around a palm-sized portion of protein.'
    },
    {
      id: 'nutrition-2',
      category: 'nutrition',
      text: 'Spread protein across three to five meals rather than loading it all at dinner.'
    },
    {
      id: 'nutrition-3',
      category: 'nutrition',
      text: 'Fill half your plate with vegetables to add volume and fiber for few calories.'
    },
    {
      id: 'nutrition-4',
      category: 'nutrition',
      text: 'Aim for 25 to 35 grams of fiber per day from vegetables, fruit, legumes and whole grains.'
    },
    {
      id: 'nutrition-5',
      category: 'nutrition',
      text: 'Plan your meals before you shop; a list is the cheapest diet tool there is.'
    },
    {
      id: 'nutrition-6',
      category: 'nutrition',
      text: 'Liquid calories add up fast. Check juices, coffees and sodas first when progress stalls.'
    },
    {
      id: 'nutrition-7',
      category: 'nutrition',
      text: 'Weigh foods for a week or two to calibrate your eye, then estimate with confidence.'
    },
    {
      id: 'nutrition-8',
      category: 'nutrition',
      text: 'A slow, moderate calorie deficit preserves more muscle than a crash diet.'
    },
    {
      id: 'nutrition-9',
      category: 'nutrition',
      text: 'Eat a mix of carbs and protein within a few hours after training to support recovery.'
    },
    {
      id: 'nutrition-10',
      category: 'nutrition',
      text: 'Keep easy protein on hand: Greek yogurt, eggs, canned tuna, cottage cheese.'
    },
    {
      id: 'nutrition-11',
      category: 'nutrition',
      text: 'Healthy fats from nuts, olive oil and fish help you absorb vitamins A, D, E and K.'
    },
    {
      id: 'nutrition-12',
      category: 'nutrition',
      text: 'Most of your results come from what you eat consistently, not from single meals.'
    },
    {
      id: 'nutrition-13',
      category: 'nutrition',
      text: 'Eat slowly. It takes roughly 20 minutes for fullness signals to catch up.'
    },
    {
      id: 'nutrition-14',
      category: 'nutrition',
      text: 'Choose whole fruit over juice to keep the fiber and stay fuller for longer.'
    },
    {
      id: 'nutrition-15',
      category: 'nutrition',
      text: 'Batch cook a protein and a grain on the weekend to make weekday meals easy.'
    },
    {
      id: 'nutrition-16',
      category: 'nutrition',
      text: 'Read the serving size on labels first; the numbers below depend on it.'
    },
    {
      id: 'nutrition-17',
      category: 'nutrition',
      text: 'Season with herbs, spices, citrus and vinegar to cut back on salt without losing flavor.'
    },
    {
      id: 'nutrition-18',
      category: 'nutrition',
      text: 'No food is off-limits. Fit treats into your week instead of banning them.'
    },
    {
      id: 'nutrition-19',
      category: 'nutrition',
      text: 'Legumes are a budget-friendly mix of protein, fiber and slow-digesting carbs.'
    },
    {
      id: 'nutrition-20',
      category: 'nutrition',
      text: 'If you get hungry late at night, check whether your earlier meals had enough protein.'
    },
    {
      id: 'nutrition-21',
      category: 'nutrition',
      text: 'Colorful plates usually mean a wider range of vitamins and antioxidants.'
    },
    {
      id: 'recovery-1',
      category: 'recovery',
      text: 'Sleep is the most powerful recovery tool you have. Aim for seven to nine hours.'
    },
    {
      id: 'recovery-2',
      category: 'recovery',
      text: 'Keep a consistent bedtime and wake time, even on weekends.'
    },
    {
      id: 'recovery-3',
      category: 'recovery',
      text: 'Muscle soreness is not a requirement for progress; it simply means the work was new.'
    },
    {
      id: 'recovery-4',
      category: 'recovery',
      text: 'Light activity on rest days, like walking or easy cycling, can ease stiffness.'
    },
    {
      id: 'recovery-5',
      category: 'recovery',
      text: 'A cool, dark, quiet bedroom helps you fall asleep faster and sleep deeper.'
    },
    {
      id: 'recovery-6',
      category: 'recovery',
      text: 'Cut off caffeine about eight hours before bed if sleep is a struggle.'
    },
    {
      id: 'recovery-7',
      category: 'recovery',
      text: 'Sharp or joint pain is a signal to stop and reassess, not to push through.'
    },
    {
      id: 'recovery-8',
      category: 'recovery',
      text: 'Foam rolling for a few minutes can make tight areas feel looser before training.'
    },
    {
      id: 'recovery-9',
      category: 'recovery',
      text: 'Dim screens and lights in the last hour before bed to help your body wind down.'
    },
    {
      id: 'recovery-10',
      category: 'recovery',
      text: 'Plan at least one full rest day per week, more when life stress is high.'
    },
    {
      id: 'recovery-11',
      category: 'recovery',
      text: 'A short nap of 20 minutes can restore alertness without leaving you groggy.'
    },
    {
      id: 'recovery-12',
      category: 'recovery',
      text: 'Recovery includes managing stress; long-term stress slows adaptation to training.'
    },
    {
      id: 'recovery-13',
      category: 'recovery',
      text: 'Mobility work done little and often beats one long session per month.'
    },
    {
      id: 'recovery-14',
      category: 'recovery',
      text: 'If your performance drops for a week or more, schedule extra rest before adding more work.'
    },
    {
      id: 'recovery-15',
      category: 'recovery',
      text: 'Protein before bed, such as cottage cheese or casein, can support overnight muscle repair.'
    },
    {
      id: 'mindset-1',
      category: 'mindset',
      text: 'Focus on habits you control, like workouts completed, rather than the number on the scale.'
    },
    {
      id: 'mindset-2',
      category: 'mindset',
      text: 'Missing one workout is nothing. Missing the next one is where habits break, so show up.'
    },
    {
      id: 'mindset-3',
      category: 'mindset',
      text: 'Small wins build momentum. Start with a goal so easy you cannot say no.'
    },
    {
      id: 'mindset-4',
      category: 'mindset',
      text: 'Compare yourself to who you were last month, not to someone else online.'
    },
    {
      id: 'mindset-5',
      category: 'mindset',
      text: 'Write down why you started and reread it when motivation dips.'
    },
    {
      id: 'mindset-6',
      category: 'mindset',
      text: 'Progress is rarely linear. Look at monthly trends, not daily changes.'
    },
    {
      id: 'mindset-7',
      category: 'mindset',
      text: 'Stack new habits onto existing ones: squats while the coffee brews, a walk after lunch.'
    },
    {
      id: 'mindset-8',
      category: 'mindset',
      text: 'Celebrate non-scale victories like better sleep, more energy and stronger lifts.'
    },
    {
      id: 'mindset-9',
      category: 'mindset',
      text: 'Motivation follows action. Start with five minutes and see how you feel.'
    },
    {
      id: 'mindset-10',
      category: 'mindset',
      text: 'Prepare for obstacles in advance: decide now what you will do when you are short on time.'
    },
    {
      id: 'mindset-11',
      category: 'mindset',
      text: 'Consistency over months beats intensity over weeks.'
    },
    {
      id: 'mindset-12',
      category: 'mindset',
      text: 'Treat setbacks as data, not as failure. Ask what you would change next time.'
    },
    {
      id: 'mindset-13',
      category: 'mindset',
      text: 'Lay out your workout clothes the night before to remove friction in the morning.'
    },
    {
      id: 'mindset-14',
      category: 'mindset',
      text: 'Find an activity you actually enjoy; it is the one you will keep doing.'
    },
    {
      id: 'mindset-15',
      category: 'mindset',
      text: 'Be patient with body composition changes. Strength often improves before the mirror shows it.'
    },
    {
      id: 'hydration-1',
      category: 'hydration',
      text: 'Start the day with a glass of water before your coffee.'
    },
    {
      id: 'hydration-2',
      category: 'hydration',
      text: 'Pale yellow urine is a simple sign that you are well hydrated.'
    },
    {
      id: 'hydration-3',
      category: 'hydration',
      text: 'Keep a refillable water bottle in sight; you will drink more without thinking about it.'
    },
    {
      id: 'hydration-4',
      category: 'hydration',
      text: 'Drink water with every meal to help reach your daily target.'
    },
    {
      id: 'hydration-5',
      category: 'hydration',
      text: 'Mild thirst can feel like hunger. Try a glass of water before reaching for a snack.'
    },
    {
      id: 'hydration-6',
      category: 'hydration',
      text: 'Sip fluids during workouts longer than 45 minutes, especially in the heat.'
    },
    {
      id: 'hydration-7',
      category: 'hydration',
      text: 'For long or very sweaty sessions, add electrolytes to replace lost sodium.'
    },
    {
      id: 'hydration-8',
      category: 'hydration',
      text: 'Fruits and vegetables like cucumber, watermelon and oranges count toward hydration.'
    },
    {
      id: 'hydration-9',
      category: 'hydration',
      text: 'Weigh yourself before and after a hard session; drink roughly 500 ml for every half kilo lost.'
    },
    {
      id: 'hydration-10',
      category: 'hydration',
      text: 'Flavor water with citrus, berries or mint if plain water feels boring.'
    },
    {
      id: 'hydration-11',
      category: 'hydration',
      text: 'Alcohol increases fluid loss. Alternate each drink with a glass of water.'
    },
    {
      id: 'hydration-12',
      category: 'hydration',
      text: 'Front-load your water earlier in the day so you are not up all night.'
    },
    {
      id: 'hydration-13',
      category: 'hydration',
      text: 'Tea and coffee contribute to daily fluid intake despite their mild caffeine content.'
    }
  ];
})();
