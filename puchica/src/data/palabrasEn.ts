// Significado en inglés, en el mismo orden que palabras.ts. La palabra chapina no se traduce: se explica.
const L = (s: string) => s.split(/[\/\n]/).map((x) => x.trim()).filter(Boolean);

export const GLOSAS_EN: Record<string, string[]> = {
  comida: L(`
Meat stew with toasted seeds / Red turkey soup / Green chicken stew / Shredded beef in tomato sauce / Guatemalan hot dog / Small corn-husk tamale / Potato tamale / Red-sauce tamale / Big cold salad for All Saints / Plantain balls stuffed with beans
Plantains in chocolate mole / Hot sweet corn drink / Rice pudding / Stuffed peppers / Tostada with guacamole / Small fried tortillas with meat / Folded fried tortillas / Tostada with beets and egg / Pork head stew / Hen soup
Beef soup / Maya meat stew wrapped in leaves / Toasted corn stew / Coconut seafood soup / Refried black beans / Fried plantains / Dry salty cheese / Roasted tomato salsa / Fried pork rinds / Fried pork chunks
Pork sausage / Grilled beef / Chicken sandwich / Crunchy sesame cookies / Sweet bread from Xela / Lard bread rolls / Milk candy sticks / Coconut candy / Coconut bite / Guatemalan French toast
Fritters in syrup / Sweet stuffed bread in syrup / Mango with ground seeds / Grilled corn / Corn with mayo, ketchup and cheese / Shaved ice / Hibiscus drink / Sweet rice drink / Small tamales with chipilín herb / Corn cakes filled with beans`),
  lugares: L(`
Maya ruins in the Petén jungle / Colonial city / Lake with three volcanoes / Turquoise river pools / Quetzaltenango, the second city / Rainy city in the highlands / Town of the Black Christ / Black sand beach / Garífuna town on the Caribbean / River to the Caribbean
Volcano you can hike / Very active volcano / Volcano with a view of Fuego / Highest peak in Central America / Volcano next to Antigua / Town with a famous market / Lakeside tourist town / City in the western mountains / Ruins with giant stelae / Ruins between two lakes
Huge Maya city in the jungle / Island town in Petén / Famous walking street downtown / Historic downtown bar / Old seat of government / Main cathedral downtown / Main downtown market / Steel tower in Zone 9 / Giant relief map of the country / Zoo in the capital
Busy cloverleaf interchange / Independence monument / Hill where the city began / Yellow arch in Antigua / Lookout over Antigua / Pacific beach town / Caribbean port / Hot city near the theme parks / Carnival city in the south / Hot southern city
Highland city west of the capital / Town of giant kites / Highland weaving town / Mountain town with horse races / Lakeside town / Lakeside Tz'utujil town / Hot springs / Sacred lake in a crater / Fort against pirates / Cloud forest reserve`),
  chapinismos: L(`
Wow! Darn! / Really cool / Nosy / Kid / Money / Blond / A lie / A problem / Curly / Exactly right
Yuck! / Show-off / Dog / Hush! / Sloppy fix / Nap / Embarrassed / Tough, hard to chew / A gossip / A ride in someone's car
Quarter, 25 cents / One cent / Any old thing / Buddy / A bunch of people / Job / Kid / Naughty kid / Turkey / Boyfriend
Face down / Hot dog vendor / Little things for sale / A racket / To carry a baby in your arms / Piece of broken glass / A little bit / Liar / Tiny piece / Little pile
Excellent / Selfish, greedy / Cheapskate / Kitten / Missing a tooth / Guatemalan / Let's go / Guys! / Quick errand / Smart, sharp`),
  tradiciones: L(`
Giant kite / Burning of the Devil, December 7 / Sawdust carpet / Purple-robed procession bearer / Holy Week procession / National wooden instrument / Dance parade in costumes / Flying pole dance / Deer dance / Maya queen contest in Cobán
Dance of the Conquest / Person dressed as a bull with fireworks / Independence torch run / September 15 parade / August fair in the capital / Ferris wheel / Fairground bingo / Religious brotherhood / Handwoven blouse / Woven skirt
Woven belt / Backstrap loom / Woven hair ribbon / Traditional outfit from Sololá / Worry doll / Wooden mask / Traditional flute / Drum and whistle / Maya log drum / Funeral march
Wooden rattle / Incense / Fragrant palm flower / Palm Sunday / Holy Week codfish / All Saints' Day / Marigold / Horse race / Carnival / Eggshells full of confetti
Spinning top / Wooden ball-and-stick toy / Wooden yo-yo / Marbles / Tag / Pull-the-onion game / Hopscotch / Breaking the piñata / The weeping woman legend / The big-hat ghost who braids hair
The ghost dog / The horse-faced woman / K'iche' hero / Sacred book of the K'iche' Maya / Maya ceremony`),
  navidad: L(`
Hot fruit punch / Nativity scene / Christmas Eve tamale / Firecrackers / Guatemalan fir tree / Pine needle garland / Little yellow fruit garland / Loofah gourd used as decoration / Colored sawdust / Christmas procession with songs
Turtle shell drum / Sparklers / Little volcano fireworks / Long string of firecrackers / Firework that chases people / Mortar firework / Midnight hug / New Christmas outfit / Baby Jesus / The Three Wise Men
Midnight Mass / Christmas carol / Little cardboard house / Moss / Red orchid for the nativity / Christmas lights / Tinsel / New Year's grapes / Suitcase for New Year's luck / Yellow underwear for luck
Baked ham / Stuffed turkey / Apple salad / Hot chocolate / Egg yolk bread / Christmas bonus / Holiday party / Secret Santa / Gift exchange / Star piñata
Stealing baby Jesus from the nativity / Little candles on December 7 / Nativity play / Advent wreath / Christmas stocking / Leftovers / Nap on the 25th / Firecrackers at noon / The same gift again / Family photo`),
  calle: L(`
Chicken bus / Three-wheeled taxi / Bus helper who shouts the route / Honking / Traffic on Roosevelt Avenue / Speed bump / Traffic light / Footbridge / Motorcycle taxi / Pickup full of people
Ice cream cart / Ice cream man's bell / Corner store / Tortilla shop / Hot corn drink stand / Market / Haggling / Drink in a bag with a straw / Juice in a plastic bag / Newspaper stand
Candy stand / Town square / Shoe shine / Candy instead of change / Parking lot / Guy who watches your car / Pothole / Downpour / Broken umbrella / Bus window that won't open
Bus seat for three / Luggage rack on the bus / Basket on the head / Packed bus / Bus stop / Leather sandals / Goods laid out on the sidewalk / Megaphone / Gas truck / Garbage truck
Traffic cop / Guard booth / Ravine / All-night pharmacy / Bakery / Barbershop / Soccer field / Pickup soccer game / Flat ball / Fruit popsicles`),
  casa: L(`
Flat griddle for tortillas / Grinding stone / Outdoor wash sink / Plastic washbasin / Gourd cup / Chocolate whisk / Clay chocolate jug / Wood-fired stove / Broom / Hammock
Plastic tablecloth / Vase / Saint's picture on the wall / Graduation photo / Calendar from the bakery / Battery radio / Old TV / Sewing machine / Cookie tin full of thread / Armchair with a plastic cover
Grandma's flying slipper / Herbal remedy / Ointment / Chamomile tea / Tiger-print blanket / Wool blanket from Momostenango / Wardrobe / Photo album / Wall clock / Plant in a tin can
Chicken coop / Clothesline / Kitchen towel / Embroidered napkin / Tortilla basket / Pot of beans / Strainer / Candle / Matches / Hidden key
Talking parrot / Sleeping cat / Courtyard / Roof tile / Big front gate / Doorbell / Flowered curtain / Apron / Bag full of bags / Dishes only for guests`),
  animales: L(`
National bird with a long green tail / Jaguar / Toucan / Howler monkey / Spider monkey / Macaw / Coati / Paca, a big forest rodent / Tapir / Manatee
Crocodile / Olive ridley sea turtle / Iguana / Black iguana / Pit viper / Coral snake / Armadillo / Opossum / Raccoon / Deer
Wild pig / Squirrel / Rabbit / Bat / Owl / Vulture / Noisy black grackle / Hummingbird / Small green parrot / Heron
Rooster / Hen / Duck / Pig / Cow / Horse / Donkey / Goat / Sheep / Cat
Giant May ant / Firefly / Butterfly / Cockroach / Mosquito / Spider / Scorpion / Toad / Crab / Whale`),
  oficios: L(`
Bus driver / Baker / Bricklayer / Tailor / Shoemaker / Carpenter / Mechanic / Electrician / Plumber / Hairdresser
Teacher / Nurse / Doctor / Dentist / Vet / Firefighter / Mail carrier / Security guard / Taxi driver / Delivery rider
Fisherman / Coffee grower / Weaver / Marimba player / Potter / Blacksmith / Florist / Butcher / Vegetable seller / Cook
Waiter / Cashier / Accountant / Lawyer / Architect / Journalist / Radio host / Photographer / Referee / Goalkeeper
Clown / Magician / Singer / Actor / Tour guide / Airline pilot / Astronaut / Programmer / Gardener / Painter`),
  mimica: L(`
Making tortillas by hand / Haggling at the market / Hanging off the bus / Dancing to marimba / Flying a kite / Breaking a piñata / Carrying a float in a procession / Eating corn with your hands / Climbing the volcano / Swatting mosquitoes
Standing in line at the bank / Driving a tuk-tuk / Setting off firecrackers / Washing clothes by hand / Sweeping the sidewalk / Peeling a mango / Falling asleep on the bus / Running in the rain / Taking a selfie / Changing a tire
Scoring a goal / Missing a penalty / Slow dancing / Singing in the shower / Looking for phone signal / Killing a cockroach / Burning your mouth with chili / Chopping onions / Grinding corn / Blowing on the fire
Carrying a baby / Bathing the dog / Chasing a hen / Milking a cow / Rowing on the lake / Weaving on a loom / Making a sawdust carpet / Playing the flute / Splitting a watermelon / Licking a popsicle
Pushing the car / Scolding with a slipper / Crying at a soap opera / Asking for a ride / Hiding the present / Stepping in a puddle / Counting money / Sneezing loudly / Eating something too hot / Knocking down coconuts`),
};
