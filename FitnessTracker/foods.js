/* Approximate calories and protein for a usual home serving. Recipes and portions differ. */
window.FOODS = `
Roti / chapati (1)|110|3
Phulka without oil (1)|80|3
Paratha, plain (1)|200|4
Aloo paratha (1)|290|6
Cooked rice (1 cup)|200|4
Brown rice, cooked (1 cup)|215|5
Jeera rice (1 cup)|260|4
Vegetable pulao (1 cup)|250|5
Veg biryani (1 plate)|400|9
Chicken biryani (1 plate)|550|27
Khichdi (1 bowl)|250|9
Idli (2)|140|4
Plain dosa (1)|170|4
Masala dosa (1)|330|7
Sambar (1 bowl)|130|6
Coconut chutney (2 tbsp)|90|1
Poha (1 plate)|270|5
Upma (1 plate)|260|6
Dhokla (4 pieces)|200|8
Thepla (1)|130|3
Besan chilla (1)|150|7
Moong dal chilla (1)|130|7
Oats with milk (1 bowl)|280|11
Muesli with milk (1 bowl)|300|10
Brown bread (2 slices)|160|6
Peanut butter (1 tbsp)|95|4
Dal, cooked (1 bowl)|180|10
Rajma curry (1 bowl)|230|11
Chole curry (1 bowl)|270|11
Mixed vegetable sabzi (1 bowl)|150|4
Green leafy sabzi (1 bowl)|120|4
Bhindi sabzi (1 bowl)|140|3
Paneer curry (1 bowl)|320|15
Paneer, raw (100 g)|300|19
Tofu (100 g)|90|10
Soya chunks, dry (30 g)|105|16
Sprouts salad (1 bowl)|130|9
Green salad (1 bowl)|50|2
Curd (1 bowl, 150 g)|95|5
Buttermilk (1 glass)|45|2
Milk, toned (1 glass, 250 ml)|150|8
Soy milk, unsweetened (1 glass)|90|8
Egg, boiled (1)|75|6
Omelette, 2 eggs|200|13
Chicken, cooked (100 g)|190|27
Chicken curry (1 bowl)|280|25
Fish, cooked (100 g)|150|23
Fish curry (1 bowl)|250|21
Banana (1)|105|1
Apple (1)|95|0
Orange (1)|65|1
Mango (1 cup)|100|1
Papaya (1 cup)|60|1
Guava (1)|70|3
Watermelon (2 cups)|90|2
Dates (2)|110|1
Almonds (10)|70|3
Walnuts (4 halves)|55|1
Roasted peanuts (30 g)|170|7
Roasted chana (30 g)|110|6
Makhana, roasted (1 bowl)|110|3
Ghee (1 tsp)|45|0
Cooking oil (1 tsp)|45|0
Tea with milk and sugar (1 cup)|90|2
Coffee with milk and sugar (1 cup)|100|3
Black coffee or green tea (1 cup)|5|0
Coconut water (1 glass)|45|1
Fruit juice (1 glass)|120|1
Soft drink (1 can)|140|0
Biscuits (3)|150|2
Samosa (1)|260|4
Vada pav (1)|300|7
Pakora (5 pieces)|300|6
Maggi / instant noodles (1 pack)|380|8
Pizza (2 slices)|550|22
Burger (1)|420|15
Gulab jamun (1)|150|2
Ladoo (1)|200|3
Ice cream (1 scoop)|140|2
`.trim().split('\n').map((l) => { const [name, kcal, protein] = l.split('|'); return { name, kcal: +kcal, protein: +protein }; });

/* Sample day plans. Each item: [food name, how many servings]. */
window.PLANS = [
  { id: 'veg', name: 'Vegetarian balanced', about: 'Everyday home food with dal, curd and vegetables.', meals: {
    Breakfast: [['Poha (1 plate)', 1], ['Milk, toned (1 glass, 250 ml)', 1]],
    Lunch: [['Roti / chapati (1)', 3], ['Dal, cooked (1 bowl)', 1], ['Mixed vegetable sabzi (1 bowl)', 1], ['Curd (1 bowl, 150 g)', 1], ['Green salad (1 bowl)', 1]],
    Snack: [['Banana (1)', 1], ['Roasted chana (30 g)', 1]],
    Dinner: [['Khichdi (1 bowl)', 1], ['Green leafy sabzi (1 bowl)', 1], ['Buttermilk (1 glass)', 1]] } },
  { id: 'protein', name: 'Vegetarian higher protein', about: 'More paneer, soya, sprouts and curd, for active adults.', meals: {
    Breakfast: [['Moong dal chilla (1)', 3], ['Curd (1 bowl, 150 g)', 1], ['Almonds (10)', 1]],
    Lunch: [['Roti / chapati (1)', 3], ['Rajma curry (1 bowl)', 1], ['Soya chunks, dry (30 g)', 1], ['Curd (1 bowl, 150 g)', 1], ['Green salad (1 bowl)', 1]],
    Snack: [['Sprouts salad (1 bowl)', 1], ['Milk, toned (1 glass, 250 ml)', 1], ['Apple (1)', 1]],
    Dinner: [['Paneer curry (1 bowl)', 1], ['Roti / chapati (1)', 2], ['Green leafy sabzi (1 bowl)', 1]] } },
  { id: 'nonveg', name: 'Non-vegetarian balanced', about: 'Eggs and chicken with rice, roti and vegetables.', meals: {
    Breakfast: [['Omelette, 2 eggs', 1], ['Brown bread (2 slices)', 1], ['Orange (1)', 1]],
    Lunch: [['Cooked rice (1 cup)', 1], ['Roti / chapati (1)', 2], ['Chicken curry (1 bowl)', 1], ['Green salad (1 bowl)', 1]],
    Snack: [['Curd (1 bowl, 150 g)', 1], ['Roasted peanuts (30 g)', 1], ['Banana (1)', 1]],
    Dinner: [['Roti / chapati (1)', 2], ['Dal, cooked (1 bowl)', 1], ['Mixed vegetable sabzi (1 bowl)', 1]] } },
  { id: 'vegan', name: 'Vegan', about: 'No dairy or eggs. Ask a doctor about vitamin B12.', meals: {
    Breakfast: [['Besan chilla (1)', 2], ['Soy milk, unsweetened (1 glass)', 1], ['Banana (1)', 1]],
    Lunch: [['Brown rice, cooked (1 cup)', 1], ['Chole curry (1 bowl)', 1], ['Mixed vegetable sabzi (1 bowl)', 1], ['Roti / chapati (1)', 2]],
    Snack: [['Roasted peanuts (30 g)', 1], ['Guava (1)', 1], ['Dates (2)', 1]],
    Dinner: [['Roti / chapati (1)', 2], ['Tofu (100 g)', 1], ['Dal, cooked (1 bowl)', 1], ['Green leafy sabzi (1 bowl)', 1]] } },
  { id: 'south', name: 'South Indian vegetarian', about: 'Idli, sambar, rice and curd through the day.', meals: {
    Breakfast: [['Idli (2)', 2], ['Sambar (1 bowl)', 1], ['Coconut chutney (2 tbsp)', 1]],
    Lunch: [['Cooked rice (1 cup)', 2], ['Sambar (1 bowl)', 1], ['Green leafy sabzi (1 bowl)', 1], ['Curd (1 bowl, 150 g)', 1]],
    Snack: [['Sprouts salad (1 bowl)', 1], ['Coffee with milk and sugar (1 cup)', 1], ['Banana (1)', 1]],
    Dinner: [['Plain dosa (1)', 2], ['Sambar (1 bowl)', 1], ['Buttermilk (1 glass)', 1]] } }
];
