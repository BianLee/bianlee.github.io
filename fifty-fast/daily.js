// What the daily game asks since game 4: things most people have heard of, with something to go on. Bian found the older games too hard
// and too obscure, so there are no mascots, small colleges or trick questions here. dailySet() in bank.js turns these names into questions.
//
// `from` is the first daily game a batch can turn up in. To add more, push a new batch that starts at least two games from today and leave
// the earlier ones alone, or games people are already playing change. A name that the game no longer has a question for is skipped.
const DAILY = [];
DAILY.push({from: 4,
// Tap the state on the map
find: 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '),
// Which state is it in?
city: `Los Angeles, CA; Chicago, IL; Houston, TX; Philadelphia, PA; Phoenix, AZ; Jacksonville, FL; Columbus, OH; Charlotte, NC; Detroit, MI; Seattle, WA; Denver, CO; Boston, MA; Nashville, TN; Baltimore, MD;
Louisville, KY; Portland, OR; Las Vegas, NV; Milwaukee, WI; Albuquerque, NM; Kansas City, MO; Atlanta, GA; Omaha, NE; Minneapolis, MN; Wichita, KS; New Orleans, LA; Honolulu, HI; Anchorage, AK; Newark, NJ;
Des Moines, IA; Little Rock, AR; Salt Lake City, UT; Huntsville, AL; Providence, RI; Sioux Falls, SD; Charleston, SC; Fargo, ND; Billings, MT; Burlington, VT; Boise, ID; San Diego, CA; Santa Barbara, CA;
Sacramento, CA; Palm Springs, CA; Dallas, TX; Austin, TX; San Antonio, TX; El Paso, TX; Galveston, TX; Miami, FL; Tampa, FL; Orlando, FL; Tallahassee, FL; Key West, FL; Buffalo, NY; Syracuse, NY; Pittsburgh, PA;
Hershey, PA; Cleveland, OH; Cincinnati, OH; Grand Rapids, MI; Memphis, TN; Knoxville, TN; Savannah, GA; Raleigh, NC; Asheville, NC; Myrtle Beach, SC; Richmond, VA; Birmingham, AL; Mobile, AL; Baton Rouge, LA;
Tucson, AZ; Flagstaff, AZ; Santa Fe, NM; Roswell, NM; Boulder, CO; Aspen, CO; Park City, UT; Reno, NV; Spokane, WA; Tacoma, WA; Eugene, OR; Bozeman, MT; Jackson Hole, WY; Cheyenne, WY; Rapid City, SD; Tulsa, OK;
St. Louis, MO; Branson, MO; Duluth, MN; Madison, WI; Green Bay, WI; Lexington, KY; Annapolis, MD; Atlantic City, NJ; Hartford, CT; New Haven, CT; Newport, RI; Cambridge, MA; Fairbanks, AK; Topeka, KS`.split(/;\s+/),
// Photos, by their name in pictures.js: which city, which state, which national park?
sky: `new-york los-angeles chicago philadelphia san-antonio san-diego dallas san-francisco seattle denver boston nashville detroit las-vegas atlanta miami minneapolis new-orleans cleveland cincinnati pittsburgh st-louis
orlando honolulu salt-lake-city kansas-city`.split(/\s+/).map(k => 'sky-' + k),
sight: `state-AK state-AZ state-CA state-CO state-FL state-HI state-IL state-IN state-KY state-LA state-ME state-MA state-MI state-MO state-NV state-NJ state-NM state-NY state-NC state-OH state-OR state-PA state-WV state-SD
state-TN state-TX state-UT state-VT state-WA state-WY denali horseshoe-bend pacific diamond-head also-IL portland-head also-LA alamo bryce independence-hall crater-lake badlands also-NC also-TN mammoth-cave teton
state-VA also-NM`.split(/\s+/),
park: `yellowstone grand-canyon yosemite zion everglades mauna-loa acadia zabriskie rocky teton olympic arches bryce sequoia redwood carlsbad mesa-verde crater-lake denali state-WA joshua-tree state-AZ state-NM badlands state-MO
smokies`.split(/\s+/),
// This or That: two that are close enough to wonder about. The ways of asking are in DAILY_ASKS.
duel: `west: San Diego, CA / Reno, NV; west: Cleveland, OH / Miami, FL; west: Pittsburgh, PA / Savannah, GA; west: Miami, FL / Detroit, MI; west: Atlanta, GA / Columbus, OH; west: El Paso, TX / Denver, CO; west: New York, NY / Savannah, GA;
west: Jacksonville, FL / Washington, DC; west: Los Angeles, CA / San Francisco, CA; west: Chicago, IL / Memphis, TN; north: San Antonio, TX / Honolulu, HI; north: Detroit, MI / Philadelphia, PA; north: Boise, ID / Detroit, MI;
north: Las Vegas, NV / Memphis, TN; north: San Diego, CA / Atlanta, GA; north: San Francisco, CA / Kansas City, MO; north: Philadelphia, PA / Sacramento, CA; north: Orlando, FL / Houston, TX; north: Las Vegas, NV / Chicago, IL;
north: Seattle, WA / Portland, OR; north: Reno, NV / Boston, MA; people: Dallas, TX / San Antonio, TX; people: Phoenix, AZ / Philadelphia, PA; people: San Francisco, CA / Columbus, OH; people: San Francisco, CA / Jacksonville, FL;
people: Philadelphia, PA / Detroit, MI; people: Memphis, TN / St. Louis, MO; people: Kansas City, MO / Pittsburgh, PA; people: Denver, CO / Boston, MA; people: El Paso, TX / Milwaukee, WI; people: Las Vegas, NV / Baltimore, MD;
people: Houston, TX / Chicago, IL; people: Seattle, WA / Austin, TX; people: Savannah, GA / Miami, FL; size: New Mexico / California; size: Georgia / Pennsylvania; size: Montana / Nevada; size: North Dakota / Florida;
size: Hawaii / West Virginia; size: Colorado / Tennessee; size: Ohio / Wyoming; size: Virginia / Maine; size: Pennsylvania / New Mexico; size: Connecticut / Maine; snow: Washington, DC / Denver, CO; snow: Anchorage, AK / New York, NY;
snow: Detroit, MI / Buffalo, NY; snow: Salt Lake City, UT / Indianapolis, IN; snow: Fargo, ND / Seattle, WA; snow: Albuquerque, NM / Boston, MA; snow: Portland, OR / Boston, MA; snow: Philadelphia, PA / Milwaukee, WI;
heat: Sacramento, CA / Los Angeles, CA; heat: Miami, FL / Phoenix, AZ; heat: Los Angeles, CA / Orlando, FL; heat: Honolulu, HI / San Diego, CA; heat: Boise, ID / San Francisco, CA; heat: Las Vegas, NV / Miami, FL;
heat: Seattle, WA / Atlanta, GA; rain: Honolulu, HI / Miami, FL; rain: Boston, MA / San Francisco, CA; rain: Philadelphia, PA / Anchorage, AK; parks: Alaska / Maine; parks: Arizona / Utah; parks: Florida / Colorado;
parks: Virginia / Washington; parks: California / Oregon; parks: Wisconsin / Utah; high: Alaska / Colorado; high: Washington / New York; high: Tennessee / Michigan; high: Maine / Hawaii; high: Florida / Maine;
first: Texas / New York; first: Montana / Hawaii; first: Ohio / Virginia; first: Minnesota / California; first: Delaware / Ohio; first: Tennessee / Maine`.split(/;\s+/),
// Trivia, always with four states to pick from. Which state is home to ...?
land: `Yosemite; the Golden Gate Bridge; Zion National Park; Acadia National Park; the Everglades; Glacier National Park; Roswell; Churchill Downs; Denali; the Alamo; the Space Needle; Pikes Peak; Monticello; the Mall of America; Area 51;
the Gateway Arch; Pearl Harbor; Devils Tower; Gettysburg; the Liberty Bell; Graceland; the Outer Banks; Cape Cod; Plymouth Rock; the Willis Tower; the Las Vegas Strip; Walt Disney World; Key West; Alcatraz; the Hollywood Sign; Old Faithful;
the red rocks of Sedona; Mount Rainier; Pike Place Market; Waikiki Beach; the Rock and Roll Hall of Fame; Wrigley Field; Dollywood; Times Square; Fenway Park; Mount Rushmore; Mount Vernon; Hilton Head Island; Aspen; the French Quarter;
the River Walk; Lambeau Field; Bourbon Street; the Atlantic City boardwalk; Dodge City`.split(/;\s+/),
food: [
  'Which state is most bourbon made in?', 'Which state is the Hershey chocolate company from?', 'Which state did Ben & Jerry’s ice cream start in?', 'Which state did McDonald’s start in?', 'Which state is Key lime pie from?',
  'Which state did Buffalo wings come from?', 'Which state is known for blue crabs and Old Bay seasoning?', 'Which state is Harley-Davidson from?', 'Which state is poke, the raw fish dish, from?', 'Which state is Jack Daniel’s whiskey made in?',
  'Which state is Tabasco sauce made in?', 'Which state grows the most potatoes?', 'Which state makes the most maple syrup?', 'Which state makes the most cheese?', 'Which state grows the most corn?', 'Which state catches the most lobster?',
  'Which state grows the most apples?', 'Which state grows the most peanuts?', 'Which state makes the most wine?', 'Which state mines the most gold?', 'Which state was Coca-Cola invented in?', 'Which state did Walmart start in?',
  'Which state did In-N-Out Burger start in?', 'Which state is Nike based in?', 'Which state is Ford based in?', 'Which state is Microsoft based in?', 'Which state did Amazon start in?', 'Which state is Target based in?',
  'Which state did Krispy Kreme start in?', 'Which state did Dunkin’ start in?'
],
fact: [
  'What is the smallest state by area?', 'Which state has the most people?', 'Which state has the fewest people?', 'What is the second-largest state by area?', 'Which state borders only one other state?', 'Which state joined the Union last?',
  'Which state is made up entirely of islands?', 'Which state did the US buy from Russia?', 'Which state was its own republic from 1836 to 1845?', 'What is the only state named after a US president?', 'Which state has the most national parks?',
  'Which state gets the least rain?', 'Which state has the longest coastline?', 'Which state has the most people per square mile?', 'Which state is split in two by the Straits of Mackinac?', 'Which state sits between Vermont and Maine?',
  'Which state split away from Virginia in 1863?', 'Which state has parishes instead of counties?', 'Which state joins Utah, Arizona and New Mexico at the Four Corners?', 'Which state has a flag that is not a rectangle?',
  'Which state holds the center point of the lower 48?', 'Which state is the town of Santa Claus that answers children’s letters in?'
],
past: [
  'Which state was first to ratify the Constitution?', 'Which state was home to Jamestown, the first lasting English settlement?', 'Which state did the Pilgrims settle in?', 'Where did the Wright brothers make their first powered flight?',
  'Which state did the forty-niners go to in search of gold?', 'Which state were the 1692 witch trials in?', 'Which state did the Civil War start in?', 'Which state was the first atomic bomb tested in?',
  'Which state was the 1969 Woodstock festival in?', 'Which state did Mount St. Helens erupt in?', 'Which state did Apollo 11 launch from?', 'Which state did Brigham Young lead the Mormon pioneers to?',
  'Which state was the gunfight at the O.K. Corral in?', 'Which state did Juneteenth begin in?', 'Which state did Custer make his last stand in?', 'Which state did the first transcontinental railroad meet in?',
  'Which state did the Pony Express set out from, heading west?', 'Which state is Valley Forge in?', 'Which state did Queen Liliʻuokalani rule?', 'Which state was part of Massachusetts until 1820?'
],
// Which state is the ... State?
nick: 'AK AZ CA FL GA HI IL IN KY LA MA MN MS MO MT NV NJ NM NY NC OH OK PA RI TN TX VT WA WI SD'.split(' '),
// Which state has this flag, which one is highlighted, and which one is this the capital of?
flag: 'AK AZ AR CA CO FL GA HI IL IA LA MD MS NV NM NC OH OK RI SC TN TX WA WY OR AL'.split(' '),
map: 'AL AZ AR CO GA ID IL IN IA KS KY LA ME MD MN MS MO MT NE NV NM NC ND OH OK OR PA SD TN UT VA WV WI WY'.split(' '),
cap: 'AK AZ AR CA CO CT FL GA HI ID IL IA LA MD MA MI MN MS MT NE NV NM NY NC OH OR PA RI SC TN TX UT VA WA WV WI WY'.split(' '),
// Which city's airport is it?
air: 'ATL DFW ORD DEN LAX JFK MCO LAS MIA SFO CLT SEA PHX BOS MSP DTW PHL SLC SAN BNA TPA HNL PDX STL MSY PIT'.split(' '),
// Tap where the city is
pin: `New York, New York; Los Angeles, California; Chicago, Illinois; Houston, Texas; Phoenix, Arizona; Philadelphia, Pennsylvania; San Antonio, Texas; San Diego, California; Dallas, Texas; Jacksonville, Florida; Austin, Texas;
Charlotte, North Carolina; Columbus, Ohio; Indianapolis, Indiana; San Francisco, California; Seattle, Washington; Denver, Colorado; Nashville, Tennessee; Oklahoma City, Oklahoma; Washington, DC; El Paso, Texas; Las Vegas, Nevada;
Boston, Massachusetts; Detroit, Michigan; Louisville, Kentucky; Portland, Oregon; Memphis, Tennessee; Baltimore, Maryland; Milwaukee, Wisconsin; Albuquerque, New Mexico; Tucson, Arizona; Atlanta, Georgia; Kansas City, Missouri; Miami, Florida;
Omaha, Nebraska; Minneapolis, Minnesota; Tampa, Florida; Cleveland, Ohio; New Orleans, Louisiana; Orlando, Florida; Cincinnati, Ohio; Pittsburgh, Pennsylvania`.split(/;\s+/),
// The list at the end
list: [
  'states that touch a Great Lake', 'states on the Pacific Ocean', 'states on the Gulf Coast', 'New England states', 'states with a direction in their name', 'states that start with M', 'states that start with N', 'states with two-word names',
  'states on Route 66', 'original colonies', 'states on the Atlantic coast', 'states that border Canada, by land or water', 'states with the most people, from the 2020 census', 'largest states by area', 'smallest states by area',
  'states the Mississippi River touches', 'states with four or five letters in their name', 'states that border Missouri', 'states that border Tennessee', 'states that border Georgia', 'states that border Illinois', 'states that border New York',
  'states that border Ohio', 'states that border Pennsylvania', 'states that border Idaho', 'states that border Nevada', 'states that border Oklahoma', 'states that border Massachusetts', 'states that border Virginia'
]});
// From game 32 on, dailySet() evens out how often each state comes up, so this batch adds most to the states that had the least.
DAILY.push({from: 32,
city: `Jackson, MS; Biloxi, MS; Wilmington, DE; Dover, DE; Bismarck, ND; Pierre, SD; Deadwood, SD; Lincoln, NE; Dodge City, KS; Bentonville, AR; Hot Springs, AR; Cedar Rapids, IA; Davenport, IA; Fort Wayne, IN; South Bend, IN; Gary, IN;
Montpelier, VT; Bangor, ME; Augusta, ME; Manchester, NH; Nashua, NH; Montgomery, AL; Tuscaloosa, AL; Missoula, MT; Helena, MT; Casper, WY; Laramie, WY; Morgantown, WV; Ocean City, MD; Hoboken, NJ; Trenton, NJ; Juneau, AK; Hilo, HI; Moab, UT;
Provo, UT; Coeur d'Alene, ID; Bend, OR; Salem, OR; Chattanooga, TN; Norfolk, VA; Charlottesville, VA; Columbia, SC; Pawtucket, RI; Stamford, CT; Taos, NM; Carson City, NV; St. Paul, MN; Bowling Green, KY`.split(/;\s+/),
sky: 'sky-portland sky-baltimore sky-charlotte sky-indianapolis sky-memphis sky-tampa sky-milwaukee sky-anchorage sky-oklahoma-city sky-phoenix sky-houston sky-austin'.split(' '),
sight: 'state-NE also-IA mesa-verde state-MN also-NJ state-RI state-KS state-NH harpers-ferry state-AL also-MI'.split(' '),
park: 'glacier mammoth-cave state-ND state-WV shenandoah petrified-forest canyonlands indiana-dunes hot-springs congaree'.split(' '),
duel: `high: Vermont / West Virginia; high: New Hampshire / Georgia; high: Mississippi / Louisiana; high: Iowa / South Dakota; high: Nebraska / Delaware; high: Texas / New Mexico; high: Oklahoma / Louisiana; size: Rhode Island / Vermont;
size: Vermont / New Jersey; size: Iowa / Nebraska; size: Kentucky / Louisiana; size: Tennessee / Arkansas; size: Wisconsin / Kansas; size: North Dakota / Nebraska; size: New York / Oklahoma; size: Mississippi / Georgia; size: Utah / North Dakota;
size: Maryland / New Hampshire; crowd: Rhode Island / Alabama; crowd: Delaware / Indiana; crowd: Connecticut / Pennsylvania; crowd: Maine / New Hampshire; crowd: Hawaii / Iowa; crowd: Wyoming / Missouri; crowd: Maryland / Michigan;
cost: Montana / Hawaii; cost: Iowa / Rhode Island; cost: New York / New Hampshire; cost: Mississippi / New Jersey; first: Arkansas / Alabama; first: Wisconsin / Tennessee; first: Idaho / Utah; first: Kansas / Michigan; first: Nevada / Oregon;
first: Missouri / Texas; first: South Dakota / Utah; first: Oregon / Vermont; first: Oklahoma / Mississippi; first: Ohio / Kentucky; first: Rhode Island / Nevada; parks: Connecticut / Maine; parks: Idaho / Massachusetts;
parks: Kansas / South Dakota; parks: Ohio / New Hampshire; parks: New Jersey / Kentucky; parks: Connecticut / North Carolina; parks: Delaware / West Virginia; snow: Omaha, NE / San Francisco, CA; snow: Kansas City, MO / Fargo, ND`.split(/;\s+/),
land: `Crater Lake; Carlsbad Caverns; Mammoth Cave; Badlands National Park; Rocky Mountain National Park; Shenandoah National Park; Fort Sumter; Mackinac Island; Hot Springs National Park; New River Gorge; Theodore Roosevelt National Park;
Craters of the Moon; Chimney Rock; the Biltmore Estate; Door County; Cooperstown; the Field of Dreams; Mount Washington; Talladega Superspeedway; the ski town of Stowe; the Newport mansions; Mystic Seaport; Fort McHenry; Stone Mountain;
the Vicksburg battlefield; the University of Notre Dame; Bryce Canyon; the Bonneville Salt Flats; Mount Hood; Multnomah Falls; the volcano Kīlauea; Cedar Point; Fort Knox; Martha’s Vineyard; Bar Harbor; the Corn Palace; Colonial Williamsburg;
the Cape Hatteras Lighthouse; Red Rocks Amphitheatre; the ski resort of Sun Valley; Kenai Fjords National Park; the town of Big Sky; the US Space & Rocket Center; the Crater of Diamonds; the Mohegan Sun casino; Dover Air Force Base;
the covered bridges of Madison County; the racetrack called the Brickyard; Camden Yards; Camp David; Lake of the Ozarks; the Delta Blues Museum; Carhenge; MetLife Stadium; Cape May; the Blue Whale of Catoosa; the Woody Guthrie Center;
Block Island; the ski resort of Killington; Lake Winnipesaukee; Harpers Ferry`.split(/;\s+/),
food: [
  'Which state is Kellogg’s cereal from?', 'Which state is Spam, the canned meat, from?', 'Which state is L.L.Bean from?', 'Which state do Vidalia onions come from?', 'Which state’s official question is “Red or green?”, about chile?',
  'Which state do marionberries come from?', 'Which state made the whoopie pie its official treat?', 'Which state’s official drink is coffee milk?', 'Which state is the pepperoni roll from?', 'Which state is known for pork roll, also called Taylor ham?',
  'Which state is known for fry sauce?', 'Which state is sugar cream pie from?', 'Which state is known for barbecue sauce made with mustard?', 'Which state is known for white barbecue sauce?', 'Which state grows the most cranberries?',
  'Which state grows the most sweet potatoes?', 'Which state grows the most pumpkins?', 'Which state grows the most rice?', 'Which state raises the most pigs?', 'Which state raises the most catfish?', 'Which state mines the most coal?',
  'Which state grows the most cotton?', 'Which state grows the most wild blueberries?', 'Which state grows the most tart cherries?', 'Which state grows the most Christmas trees?', 'Which state makes the most honey?', 'Which state raises the most turkeys?',
  'Which state was Pepsi invented in?', 'Which state was Dr Pepper invented in?', 'Which state was Kool-Aid invented in?', 'Which state did Domino’s Pizza start in?', 'Which state did Pizza Hut start in?', 'Which state did Wendy’s start in?',
  'Which state is John Deere based in?', 'Which state is Under Armour based in?', 'Which state did Subway start in?', 'Which state did Sonic Drive-In start in?', 'Which state is Burton Snowboards based in?', 'Which state did Cracker Barrel start in?',
  'Which state is Berkshire Hathaway based in?'
],
fact: [
  'What is the largest state by area?', 'Which state has a one-syllable name?', 'Which of the lower 48 states joined the Union last?', 'Which state has a one-house legislature?', 'Which state borders three Canadian provinces?',
  'Which state gave the land that Washington, D.C. stands on?', 'Which state has the fewest counties?', 'What is the only state whose name ends in “k”?', 'Which state has the shortest ocean coastline?', 'Which is the only state entirely inside Appalachia?',
  'Which state has a marker for the center of North America?', 'Which state shares the Delmarva Peninsula with Maryland and Virginia?'
],
past: [
  'Which state did the Hindenburg airship crash in?', 'Which state did the Battle of Antietam take place in?', 'Which colony, now a state, did Roger Williams found?', 'Which state had the 1925 trial over teaching evolution?',
  'Which state gave women the vote in 1869, while still a territory?', 'Which state had land runs that gave settlers its nickname?', 'Which state did Buddy Holly’s plane crash in?', 'Which state did Lewis and Clark meet Sacagawea in?',
  'Which state did Lewis and Clark build Fort Clatsop in, near the Pacific?', 'Which state were Ethan Allen’s Green Mountain Boys from?', 'Which state did Arbor Day start in?', 'Which state did the Ringling Bros. circus start in?',
  'Which state did Daniel Boone’s Wilderness Road lead settlers to?', 'Which state did the Tuskegee Airmen train in?', 'Which state is the arsenal that John Brown raided in 1859 in?', 'Which state did the Little Rock Nine go to school in?'
],
nick: 'CO CT DE ID IA KS ME NE NH ND OR UT WV AR SC VA'.split(' '),
flag: 'UT IN DE MO MN'.split(' '),
map: 'CT DE MA MI NH NJ NY RI SC VT WA'.split(' '),
cap: 'AL KY ME MO ND NH NJ SD VT DE KS'.split(' '),
air: 'CLE IND MCI AUS SAT BWI RDU JAX MKE ANC ABQ BUF CVG CMH'.split(' '),
// Which state has this shape? Not Colorado and Wyoming, which look alike.
shape: 'AL AK AZ AR CA CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI'.split(' '),
pin: `Salt Lake City, Utah; Boise, Idaho; Buffalo, New York; St. Louis, Missouri; Richmond, Virginia; Little Rock, Arkansas; Des Moines, Iowa; Sioux Falls, South Dakota; Fargo, North Dakota; Billings, Montana; Providence, Rhode Island;
Charleston, South Carolina; Birmingham, Alabama; Savannah, Georgia; Spokane, Washington; Reno, Nevada; Burlington, Vermont; Portland, Maine; Cheyenne, Wyoming; Charleston, West Virginia; Raleigh, North Carolina; Tulsa, Oklahoma; Wichita, Kansas;
Madison, Wisconsin; Baton Rouge, Louisiana; Jackson, Mississippi; Hartford, Connecticut; Wilmington, Delaware; Manchester, New Hampshire; Newark, New Jersey; Lexington, Kentucky; Mobile, Alabama; Virginia Beach, Virginia`.split(/;\s+/),
list: ['states that border Arkansas', 'states that border Iowa', 'states that border Nebraska', 'states that border Kentucky', 'states that border South Dakota', 'states that border West Virginia', 'states that border Wyoming',
  'states that end with the letter S', 'states that joined the Union after 1900']
});
// The seven quick questions of a game. Where there are several kinds, they take turns from day to day. The first opens the game, the last
// comes just before the list, and those between are in another order each day.
const DAILY_SLOTS = [['find'], ['city'], ['sky', 'sight', 'park'], ['duel'], ['land', 'food', 'fact', 'nick', 'past'], ['flag', 'cap', 'map', 'air'], ['pin']];
const EVENED = 32, EVENED_SLOTS = DAILY_SLOTS.map(kinds => kinds.includes('map') ? [...kinds, 'shape'] : kinds);   // the first game that evens out the states
const DAILY_ASKS = {west: 'Which city is farther west', north: 'Which city is farther north', people: 'Which city has more people', size: 'Which state is bigger', snow: 'Which city gets more snow in a typical year',
  heat: 'Which city has hotter summer days', rain: 'Which city gets more rain and snow in a typical year', parks: 'Which state has more national parks', high: 'Which state’s highest point is higher', first: 'Which state joined the US first',
  crowd: 'Which state has more people per square mile', cost: 'Which state is more expensive to live in'};
