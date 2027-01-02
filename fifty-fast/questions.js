// Lists of facts added since launch, in batches. Most questions are made from these by bank.js; the ones written out in full
// are those that don't follow a pattern. Cities are in cities.txt. The first ones are in data.js.
// Checked in December 2026: landmarks against Wikidata, the rest against the page named at the end of each row
// (an article on English Wikipedia, unless it is a web address).
//
// `from` is the first daily game a batch can turn up in, so adding one never changes a game people may already be playing.
// To add more, push a new batch that starts at least two games from today, and leave the earlier batches as they are.
const MORE = [];
MORE.push({from: 3,
// Which state is home to ...?
land: {
  NV:['the Las Vegas Strip'], FL:['Walt Disney World','Key West','the Kennedy Space Center','Daytona Beach'], CA:['Alcatraz','the Hollywood Sign','Joshua Tree National Park','Disneyland'],
  WY:['Old Faithful','Grand Teton National Park'], UT:['Bryce Canyon','the Bonneville Salt Flats'], AZ:['the red rocks of Sedona','the London Bridge that was moved from England'], NM:['White Sands National Park','Taos Pueblo'],
  WA:['Mount Rainier','Pike Place Market'], OR:['Mount Hood','Multnomah Falls'], HI:['Waikiki Beach','the volcano Kīlauea'], OH:['the Rock and Roll Hall of Fame','Cedar Point'],
  IL:['Wrigley Field'], TN:['Dollywood','the Grand Ole Opry'], KY:['Fort Knox'], PA:['Independence Hall','Fallingwater'], NY:['Times Square','Coney Island'],
  MA:['Fenway Park','Martha’s Vineyard','Walden Pond'], ME:['Bar Harbor'], SD:['Mount Rushmore','the Corn Palace'], VA:['Mount Vernon','Colonial Williamsburg','the Pentagon'],
  NC:['the Cape Hatteras Lighthouse'], SC:['Hilton Head Island'], GA:['the golf course where the Masters is played','the Okefenokee Swamp'], CO:['Aspen','Mesa Verde','Red Rocks Amphitheatre'], ID:['the ski resort of Sun Valley'],
  LA:['the French Quarter'], TX:['the Johnson Space Center','the River Walk'], MI:['the Henry Ford Museum'], AK:['Kenai Fjords National Park'], MT:['the town of Big Sky']
},

// Which city is ...? [nickname, city, state, other accepted answers], checked against each city's own article
called: [
  ['the Big Easy','New Orleans','LA'],
  ['the Windy City','Chicago','IL'],
  ['the Mile High City','Denver','CO'],
  ['the Motor City','Detroit','MI'],
  ['the Big Apple','New York City','NY','New York,NYC'],
  ['the City of Brotherly Love','Philadelphia','PA','Philly'],
  ['the Emerald City','Seattle','WA'],
  ['Sin City','Las Vegas','NV','Vegas'],
  ['Music City','Nashville','TN'],
  ['Beantown','Boston','MA'],
  ['Space City','Houston','TX'],
  ['the Steel City','Pittsburgh','PA']
],
// Which state ... the most ...? [verb, what, state, source]
most: [
  ['grows','potatoes','ID','Idaho'],
  ['makes','maple syrup','VT','Maple syrup'],
  ['makes','cheese','WI','Wisconsin cheese'],
  ['grows','cranberries','WI','Cranberry'],
  ['grows','corn','IA','Iowa'],
  ['catches','lobster','ME','Maine'],
  ['grows','apples','WA','Washington (state)'],
  ['grows','peanuts','GA','https://www.georgiaencyclopedia.org/articles/business-economy/peanuts/'],
  ['makes','wine','CA','California wine'],
  ['grows','sweet potatoes','NC','https://carolinademography.cpc.unc.edu/2021/11/17/north-carolina-leading-sweet-potato-production-for-50-years/'],
  ['grows','pumpkins','IL','https://www.ers.usda.gov/newsroom/trending-topics/pumpkins-background-statistics']
],
// Which state or city did it start in, was it invented in, or is it based in? [name, how, answer, state, other accepted answers, source]
makers: [
  ['Coca-Cola','invented','Georgia','GA','Atlanta','Coca-Cola'],
  ['Pepsi','invented','North Carolina','NC','','Pepsi'],
  ['Dr Pepper','invented','Texas','TX','Waco','Dr Pepper'],
  ['Starbucks','start','Seattle','WA','','Starbucks'],
  ['Walmart','start','Arkansas','AR','','Walmart'],
  ['In-N-Out Burger','start','California','CA','','In-N-Out Burger'],
  ['Whataburger','start','Texas','TX','','Whataburger'],
  ['Kool-Aid','invented','Nebraska','NE','','Kool-Aid'],
  ['Nike','based','Oregon','OR','','Nike, Inc.'],
  ['Ford','based','Michigan','MI','','Ford Motor Company'],
  ['Microsoft','based','Washington','WA','','Microsoft'],
  ['FedEx','based','Memphis','TN','','FedEx']
],
// [question, answer, states to light up, other accepted answers, source]
past: [
  ['Which state was first to ratify the Constitution?','Delaware','DE','','Delaware'],
  ['Which state was home to Jamestown, the first lasting English settlement?','Virginia','VA','','Jamestown, Virginia'],
  ['Which state did the Pilgrims settle in?','Massachusetts','MA','','Plymouth Colony'],
  ['Where did the Wright brothers make their first powered flight?','North Carolina','NC','Kitty Hawk,Kill Devil Hills','Wright brothers'],
  ['Which state did the forty-niners go to in search of gold?','California','CA','','California gold rush'],
  ['Which state were the 1692 witch trials in?','Massachusetts','MA','Salem','Salem witch trials'],
  ['Which state did Lee surrender to Grant in?','Virginia','VA','Appomattox,Appomattox Court House','Battle of Appomattox Court House'],
  ['Which state did the Civil War start in?','South Carolina','SC','Fort Sumter','Battle of Fort Sumter'],
  ['Which river did Washington cross on Christmas night in 1776?','Delaware River','NJ PA','','George Washington\'s crossing of the Delaware River'],
  ['Which state is Valley Forge in?','Pennsylvania','PA','','Valley Forge'],
  ['Which state did the British surrender in at Yorktown?','Virginia','VA','','Siege of Yorktown'],
  ['Which city was President Kennedy shot in?','Dallas','TX','','Assassination of John F. Kennedy'],
  ['Which city was Martin Luther King Jr. killed in?','Memphis','TN','','Assassination of Martin Luther King Jr.'],
  ['Which state did the first transcontinental railroad meet in?','Utah','UT','Promontory,Promontory Summit','First transcontinental railroad'],
  ['Which state was the first atomic bomb tested in?','New Mexico','NM','','Trinity (nuclear test)'],
  ['Which city had the bus boycott that Rosa Parks started?','Montgomery','AL','','Montgomery bus boycott'],
  ['Which state did the Little Rock Nine go to school in?','Arkansas','AR','','Little Rock Nine'],
  ['Which state was the 1969 Woodstock festival in?','New York','NY','','Woodstock'],
  ['Which state had the Three Mile Island nuclear accident?','Pennsylvania','PA','','Three Mile Island accident'],
  ['Which state did Mount St. Helens erupt in?','Washington','WA','','1980 eruption of Mount St. Helens'],
  ['Which state did the Exxon Valdez spill oil in?','Alaska','AK','','Exxon Valdez oil spill'],
  ['Which state did Apollo 11 launch from?','Florida','FL','','Apollo 11'],
  ['Which country sold Louisiana to the US in 1803?','France','LA','','Louisiana Purchase'],
  ['Which country gave the US the Statue of Liberty?','France','NY','','Statue of Liberty'],
  ['Which city was once called New Amsterdam?','New York City','NY','New York,NYC,Manhattan','New Amsterdam'],
  ['Which state did Brigham Young lead the Mormon pioneers to?','Utah','UT','','Mormon pioneers'],
  ['Which state was the gunfight at the O.K. Corral in?','Arizona','AZ','Tombstone','Gunfight at the O.K. Corral'],
  ['Which state did Queen Liliʻuokalani rule?','Hawaii','HI','','Liliʻuokalani'],
  ['Which state did Juneteenth begin in?','Texas','TX','Galveston','Juneteenth'],
  ['Which state did the Hindenburg airship crash in?','New Jersey','NJ','','Hindenburg disaster'],
  ['Which state was the Brown family from in Brown v. Board of Education?','Kansas','KS','Topeka','Brown v. Board of Education'],
  ['Which city did Hurricane Katrina flood in 2005?','New Orleans','LA','','Hurricane Katrina'],
  ['Which California city was wrecked by an earthquake in 1906?','San Francisco','CA','','1906 San Francisco earthquake'],
  ['Which city was the Declaration of Independence signed in?','Philadelphia','PA','Philly','United States Declaration of Independence'],
  ['Which city’s harbor did colonists dump British tea into in 1773?','Boston','MA','','Boston Tea Party'],
  ['Which state did the Battle of Antietam take place in?','Maryland','MD','','Battle of Antietam'],
  ['Which state was the Wounded Knee massacre in?','South Dakota','SD','','Wounded Knee Massacre'],
  ['Which state was the Donner Party trying to reach?','California','CA','','Donner Party'],
  ['Which state did the Pony Express set out from, heading west?','Missouri','MO','','Pony Express'],
  ['Which colony, now a state, did Roger Williams found?','Rhode Island','RI','','Roger Williams'],
  ['Which state had the 1925 trial over teaching evolution?','Tennessee','TN','','Scopes trial'],
  ['Which state gave women the vote in 1869, while still a territory?','Wyoming','WY','','Women\'s suffrage in Wyoming'],
  ['Which state had land runs that gave settlers its nickname?','Oklahoma','OK','','Land Rush of 1889']
],
food: [
  ['Which state is most bourbon made in?','Kentucky','KY','','Bourbon whiskey'],
  ['Which state is Tabasco sauce made in?','Louisiana','LA','','Tabasco sauce'],
  ['Which state is Jack Daniel’s whiskey made in?','Tennessee','TN','','Jack Daniel\'s'],
  ['Which state is the Hershey chocolate company from?','Pennsylvania','PA','','The Hershey Company'],
  ['Which state did Ben & Jerry’s ice cream start in?','Vermont','VT','','Ben & Jerry\'s'],
  ['Which city is known for deep-dish pizza?','Chicago','IL','','Chicago-style pizza'],
  ['Which city is the cheesesteak from?','Philadelphia','PA','Philly','Cheesesteak'],
  ['Which state did McDonald’s start in?','California','CA','','McDonald\'s'],
  ['Which state is Key lime pie from?','Florida','FL','','Key lime pie'],
  ['Which state did Buffalo wings come from?','New York','NY','','Buffalo wing'],
  ['Which state is known for blue crabs and Old Bay seasoning?','Maryland','MD','','Old Bay Seasoning'],
  ['Which state is Kellogg’s cereal from?','Michigan','MI','Battle Creek','Kellogg\'s'],
  ['Which state is Spam, the canned meat, from?','Minnesota','MN','','Spam (food)'],
  ['Which state is Harley-Davidson from?','Wisconsin','WI','Milwaukee','Harley-Davidson'],
  ['Which state is L.L.Bean from?','Maine','ME','','L.L.Bean'],
  ['Which state grows almost all US almonds?','California','CA','','Almonds in California'],
  ['Which state do Vidalia onions come from?','Georgia','GA','','Vidalia onion'],
  ['Which state’s official question is “Red or green?”, about chile?','New Mexico','NM','','New Mexico chile']
],
fact: [
  ['What is the only state named after a US president?','Washington','WA','','Washington (state)'],
  ['Which state has the most national parks?','California','CA','','List of national parks of the United States'],
  ['Which state has the most counties?','Texas','TX','','County (United States)'],
  ['Which state has the fewest counties?','Delaware','DE','','County (United States)'],
  ['What is the tallest mountain in the lower 48?','Mount Whitney','CA','','Mount Whitney'],
  ['Which river forms most of the border between Washington and Oregon?','Columbia River','WA OR','','Columbia River'],
  ['Which river runs past Cincinnati and Louisville?','Ohio River','OH KY','','Ohio River'],
  ['Which river runs along the west side of Manhattan?','Hudson River','NY','Hudson','Hudson River'],
  ['Which Great Lake is Chicago on?','Lake Michigan','IL','','Lake Michigan'],
  ['Which Great Lake is Cleveland on?','Lake Erie','OH','','Lake Erie'],
  ['Which Great Lake is the smallest by area?','Lake Ontario','NY','Lake America','Great Lakes'],
  ['Which bay nearly splits Maryland in two?','Chesapeake Bay','MD VA','Chesapeake','Chesapeake Bay'],
  ['Which state gets the least rain?','Nevada','NV','','Nevada'],
  ['Which state has the longest coastline?','Alaska','AK','','List of U.S. states and territories by coastline'],
  ['What is the biggest island in the US called?','Hawaii','HI','Big Island,The Big Island','List of islands of the United States by area'],
  ['Which lake sits on the border of California and Nevada?','Lake Tahoe','CA NV','','Lake Tahoe'],
  ['Which river was dammed to make Lake Mead?','Colorado River','NV AZ','','Lake Mead'],
  ['Which state has a panhandle that holds Amarillo?','Texas','TX','','Texas panhandle'],
  ['What is the only state whose name ends in “k”?','New York','NY','','New York (state)'],
  ['What are the mountains just west of Denver called?','Rocky Mountains','CO','Rockies,Rocky,Rocky Mountain','Rocky Mountains']
],

// [prompt, states, source]
lists: [
  ['states that border Canada, by land or water','AK WA ID MT ND MN MI OH PA NY VT NH ME','Canada–United States border'],
  ['states on the Pacific Ocean','CA OR WA AK HI','West Coast of the United States'],
  ['states on the Gulf Coast','TX LA MS AL FL','Gulf Coast of the United States'],
  ['New England states','ME NH VT MA RI CT','New England'],
  ['states with a direction in their name','NC ND SC SD WV','List of states and territories of the United States'],
  ['states crossed by Interstate 95','ME NH MA RI CT NY NJ PA DE MD VA NC SC GA FL','Interstate 95'],
  ['states crossed by Interstate 80','CA NV UT WY NE IA IL IN OH PA NJ','Interstate 80'],
  ['states crossed by Interstate 10','CA AZ NM TX LA MS AL FL','Interstate 10'],
  ['states crossed by Interstate 40','CA AZ NM TX OK AR TN NC','Interstate 40'],
  ['states the Ohio River touches','PA OH WV KY IN IL','Ohio River'],
  ['states the Colorado River touches','CO UT AZ NV CA','Colorado River'],
  ['states the Missouri River touches','MT ND SD NE IA KS MO','Missouri River'],
  ['states with four or five letters in their name','IA OH UT ID ME TX','List of states and territories of the United States'],
  ['states whose capital is also their biggest city','AZ AR CO GA HI ID IN IA MA MS OH OK RI TN UT WV WY','List of capitals in the United States'],
  ['states that joined the Union after 1900','OK NM AZ AK HI','List of U.S. states by date of admission to the Union'],
  ['states with land from the Louisiana Purchase','AR MO IA OK KS NE LA MN ND SD MT WY CO NM TX','Louisiana Purchase'],
  ['states on the Continental Divide Trail','MT ID WY CO NM','Continental Divide Trail'],
  ['states with only one member in the US House','AK DE ND SD VT WY','List of United States congressional districts'],
  ['states with the most people, from the 2020 census','CA TX FL NY PA IL OH GA NC MI','List of U.S. states and territories by population'],
  ['largest states by area','AK TX CA MT NM AZ NV CO OR WY','List of U.S. states and territories by area'],
  ['smallest states by area','RI DE CT NJ NH VT MA HI MD WV','List of U.S. states and territories by area'],
  ['states that end with the letter S','AR IL KS MA TX','List of states and territories of the United States']
]
});

MORE.push({from: 4,
// The best known college of each state that data.js has none from: state, school, team name, other accepted answers. Moved here from colleges.js.
school: `
AK|the University of Alaska Fairbanks|Nanooks
DE|the University of Delaware|Fightin' Blue Hens|Blue Hens,Fighting Blue Hens
HI|the University of Hawaii|Rainbow Warriors|Warriors
ME|the University of Maine|Black Bears|Bears
MT|the University of Montana|Grizzlies|Griz
ND|North Dakota State University|Bison
NH|the University of New Hampshire|Wildcats
NM|the University of New Mexico|Lobos
RI|the University of Rhode Island|Rams
SD|South Dakota State University|Jackrabbits|Jacks
VT|the University of Vermont|Catamounts
WY|the University of Wyoming|Cowboys`.trim().split('\n').map(r => r.split('|')),
// Two landmarks at least for every state
land: {
  AL:['the US Space & Rocket Center'], AR:['the Crater of Diamonds'], CT:['the Mohegan Sun casino'], DE:['Cape Henlopen','Dover Air Force Base'], IA:['the covered bridges of Madison County'],
  IN:['the racetrack called the Brickyard'], KS:['Allen Fieldhouse'], MD:['Camden Yards','Camp David'], MO:['Lake of the Ozarks','the Harry S. Truman Presidential Library'], MS:['the old mansions of Natchez','the Delta Blues Museum'],
  ND:['Fort Mandan, where Lewis and Clark spent their first winter'], NE:['Carhenge','the Henry Doorly Zoo'], NH:['Lake Winnipesaukee'], NJ:['MetLife Stadium','Cape May'],
  OK:['the Blue Whale of Catoosa','the capital of the Cherokee Nation, Tahlequah','the Woody Guthrie Center'], RI:['Block Island'], VT:['the ski resort of Killington'], WI:['Lambeau Field','Taliesin, the home of Frank Lloyd Wright'], WV:['Harpers Ferry']
},
called: [
  ['Charm City','Baltimore','MD'],
  ['the Gateway to the West','St. Louis','MO'],
  ['Cowtown','Fort Worth','TX'],
  ['the City of Angels','Los Angeles','CA','LA'],
  ['Rose City','Portland','OR'],
  ['Cream City','Milwaukee','WI'],
  ['Derby City','Louisville','KY'],
  ['Titletown','Green Bay','WI'],
  ['the City of Oaks','Raleigh','NC'],
  ['the Biggest Little City in the World','Reno','NV'],
  ['the Live Music Capital of the World','Austin','TX'],
  ['Circle City','Indianapolis','IN','Indy'],
  ['Bluff City','Memphis','TN'],
  ['the Rubber Capital of the World','Akron','OH'],
  ['the Insurance Capital of the World','Hartford','CT']
],
// The farm rows from the Agriculture Department are for 2025 or 2026. Peaches, cultivated blueberries and sunflowers are left out: California
// grows far more peaches than the states known for them, and the lead in the other two changes hands.
most: [
  ['grows','rice','AR','https://esmis.nal.usda.gov/sites/default/release-files/796015/crop0826.txt'],
  ['raises','pigs','IA','https://www.nass.usda.gov/Newsroom/printable/2026/06-25-2026.pdf'],
  ['raises','catfish','MS','Mississippi'],
  ['grows','hops','WA','https://esmis.nal.usda.gov/sites/default/release-files/796196/hopsan26.txt'],
  ['mines','coal','WY','Coal mining in the United States'],
  ['mines','gold','NV','Gold mining in Nevada'],
  ['grows','cotton','TX','https://esmis.nal.usda.gov/sites/default/release-files/796015/crop0826.txt'],
  ['grows','oranges','CA','https://esmis.nal.usda.gov/sites/default/release-files/796038/cfrt0826.txt'],
  ['grows','wild blueberries','ME','https://esmis.nal.usda.gov/sites/default/release-files/795891/ncit0526.txt'],
  ['grows','tart cherries','MI','https://esmis.nal.usda.gov/sites/default/release-files/795891/ncit0526.txt'],
  ['grows','Christmas trees','OR','https://www.fox9.com/news/which-states-produce-most-christmas-trees'],
  ['makes','honey','ND','https://esmis.nal.usda.gov/sites/default/release-files/795818/hony0326.txt'],
  ['raises','turkeys','MN','https://esmis.nal.usda.gov/sites/default/release-files/796080/tuky0926.txt'],
  ['grows','mushrooms','PA','https://esmis.nal.usda.gov/sites/default/release-files/796023/mush0826.txt']
],
makers: [
  ['Amazon','start','Washington','WA','Seattle,Bellevue','Amazon (company)'],
  ['Apple','based','California','CA','Cupertino','Apple Inc.'],
  ['Target','based','Minnesota','MN','Minneapolis','Target Corporation'],
  ['Delta Air Lines','based','Georgia','GA','Atlanta','Delta Air Lines'],
  ['Domino’s Pizza','start','Michigan','MI','Ypsilanti','Domino\'s'],
  ['Pizza Hut','start','Kansas','KS','Wichita','Pizza Hut'],
  ['Wendy’s','start','Ohio','OH','Columbus','Wendy\'s'],
  ['Krispy Kreme','start','North Carolina','NC','Winston-Salem','Krispy Kreme'],
  ['Dunkin’','start','Massachusetts','MA','Quincy','Dunkin\''],
  ['John Deere','based','Illinois','IL','Moline','John Deere'],
  ['Under Armour','based','Maryland','MD','Baltimore','Under Armour'],
  ['Subway','start','Connecticut','CT','Bridgeport','Subway (restaurant)'],
  ['CVS','based','Rhode Island','RI','Woonsocket','CVS Health'],
  ['Sonic Drive-In','start','Oklahoma','OK','Shawnee','Sonic Drive-In'],
  ['Burton Snowboards','based','Vermont','VT','Burlington','Burton Snowboards'],
  ['Cracker Barrel','start','Tennessee','TN','Lebanon','Cracker Barrel'],
  ['Berkshire Hathaway','based','Nebraska','NE','Omaha','Berkshire Hathaway'],
  ['DuPont','based','Delaware','DE','Wilmington','DuPont'],
  ['Albertsons','based','Idaho','ID','Boise','Albertsons'],
  ['JCPenney','start','Wyoming','WY','Kemmerer','JCPenney'],
  ['Barq’s root beer','invented','Mississippi','MS','Biloxi','Barq\'s'],
  ['Eli Lilly','based','Indiana','IN','Indianapolis','Eli Lilly and Company']
],
past: [
  ['Which state was the Freedom Summer voter drive of 1964 in?','Mississippi','MS','','Freedom Summer'],
  ['Which state did Grant win the siege of Vicksburg in?','Mississippi','MS','','Siege of Vicksburg'],
  ['Which state did the Amistad captives first go on trial in?','Connecticut','CT','','United States v. The Amistad'],
  ['Which state did Buddy Holly’s plane crash in?','Iowa','IA','','The Day the Music Died'],
  ['Which state was the Ruby Ridge standoff in?','Idaho','ID','','Ruby Ridge standoff'],
  ['Which state was the Battle of Tippecanoe fought in?','Indiana','IN','','Battle of Tippecanoe'],
  ['Which state did Lewis and Clark meet Sacagawea in?','North Dakota','ND','','Sacagawea'],
  ['Which state did Lewis and Clark build Fort Clatsop in, near the Pacific?','Oregon','OR','','Fort Clatsop'],
  ['Which state were the 1970 Kent State shootings in?','Ohio','OH','','Kent State shootings'],
  ['Which state is the arsenal that John Brown raided in 1859 in?','West Virginia','WV','Harpers Ferry','John Brown\'s raid on Harpers Ferry'],
  ['Which state were Ethan Allen’s Green Mountain Boys from?','Vermont','VT','','Green Mountain Boys'],
  ['Which state did Custer make his last stand in?','Montana','MT','','Battle of the Little Bighorn'],
  ['Which city burned in the Great Fire of 1871?','Chicago','IL','','Great Chicago Fire'],
  ['Which city did Motown Records start in?','Detroit','MI','','Motown'],
  ['Which state did Sherman’s March to the Sea cross?','Georgia','GA','','Sherman\'s March to the Sea'],
  ['Which state did Arbor Day start in?','Nebraska','NE','','Arbor Day'],
  ['Which state were most US nuclear bombs tested in?','Nevada','NV','','Nevada Test Site'],
  ['Which state did the Ringling Bros. circus start in?','Wisconsin','WI','Baraboo','Baraboo, Wisconsin'],
  ['Which state did Daniel Boone’s Wilderness Road lead settlers to?','Kentucky','KY','','Wilderness Road'],
  ['Which state was the 1944 Bretton Woods conference held in?','New Hampshire','NH','','Bretton Woods Conference'],
  ['Which state was part of Massachusetts until 1820?','Maine','ME','','Maine'],
  ['Which state did the Tuskegee Airmen train in?','Alabama','AL','','Tuskegee Airmen'],
  ['Which state, then Indian Territory, did the Trail of Tears end in?','Oklahoma','OK','','Trail of Tears'],
  ['Which state was Wild Bill Hickok shot in?','South Dakota','SD','Deadwood','Wild Bill Hickok'],
  ['Which state was the Sand Creek massacre in?','Colorado','CO','','Sand Creek massacre']
],
food: [
  ['Which city is toasted ravioli from?','St. Louis','MO','','Toasted ravioli'],
  ['Which city is known for burnt ends?','Kansas City','MO','','Burnt ends'],
  ['Which city is the po’ boy sandwich from?','New Orleans','LA','','Po\' boy'],
  ['Which city is known for hot chicken?','Nashville','TN','','Hot chicken'],
  ['Which state do marionberries come from?','Oregon','OR','','Marionberry'],
  ['Which state is poke, the raw fish dish, from?','Hawaii','HI','','Poke (dish)'],
  ['Which state is known for the runza, a bun stuffed with beef and cabbage?','Nebraska','NE','','Runza'],
  ['Which state made the whoopie pie its official treat?','Maine','ME','','List of U.S. state foods'],
  ['Which state’s official drink is coffee milk?','Rhode Island','RI','','Coffee milk'],
  ['Which state is the pepperoni roll from?','West Virginia','WV','','Pepperoni roll'],
  ['Which state is known for pork roll, also called Taylor ham?','New Jersey','NJ','','Pork roll'],
  ['Which state is known for fry sauce?','Utah','UT','','Fry sauce'],
  ['Which state is sugar cream pie from?','Indiana','IN','','Sugar cream pie'],
  ['Which state is known for barbecue sauce made with mustard?','South Carolina','SC','','Barbecue in South Carolina'],
  ['Which state is she-crab soup from?','South Carolina','SC','','She-crab soup'],
  ['Which state is known for white barbecue sauce?','Alabama','AL','','Barbecue sauce'],
  ['Which state is comeback sauce from?','Mississippi','MS','','Comeback sauce']
],
fact: [
  ['Which state has the shortest ocean coastline?','New Hampshire','NH','','List of U.S. states and territories by coastline'],
  ['Which state has the most people per square mile?','New Jersey','NJ','','New Jersey'],
  ['Which is the only state entirely inside Appalachia?','West Virginia','WV','','Appalachia'],
  ['Which state has a marker for the center of North America?','North Dakota','ND','','Rugby, North Dakota'],
  ['Which state is the town of Santa Claus that answers children’s letters in?','Indiana','IN','','Santa Claus, Indiana'],
  ['Which river runs past both Memphis and Vicksburg?','Mississippi River','TN MS','','Mississippi River'],
  ['Which river runs through Hells Canyon, between Idaho and Oregon?','Snake River','ID OR','','Hells Canyon'],
  ['Which river separates Vermont from New Hampshire?','Connecticut River','VT NH','','Connecticut River'],
  ['Which river separates Iowa from Nebraska?','Missouri River','IA NE','','Missouri River'],
  ['Which big lake lies between Vermont and New York?','Lake Champlain','VT NY','','Lake Champlain'],
  ['Which mountains cover northern Arkansas and southern Missouri?','Ozarks','AR MO','Ozark Mountains,Ozark','Ozarks'],
  ['Which mountains in western South Dakota hold Mount Rushmore?','Black Hills','SD','','Black Hills'],
  ['Which state shares the Delmarva Peninsula with Maryland and Virginia?','Delaware','DE','','Delmarva Peninsula']
]
});
// "Which state borders both ...?": the answer, then the two neighbors. No other state touches both, not even across water or at a corner.
MORE.push({from: 5, both: 'GA FL NC, TN KY MS, TN AR VA, MS AL LA, NV CA OR, NM AZ TX, OK KS TX, OK MO NM, MO IL KS, MO KY NE, MO IA OK, AZ CA NM, OR CA WA, NE CO IA, NE KS SD, WY CO MT, WY ID NE, MA CT NH, MA NH RI, NY NJ VT, NY CT PA, PA NJ OH, PA NY WV, MD DE VA, AL FL MS, NC SC VA, MT ID ND, IA MN MO, IA IL SD, KY IN TN, KY IL VA, IL KY WI, IL IN IA, OH MI PA, SD MN WY, SD NE ND, CO KS UT, CO NE NM, AR LA MO, AR TN TX, AR MS OK, TX LA NM, NH ME VT, VA NC WV, VA MD TN, MN ND WI, MI OH WI, ID MT WA, ID OR WY'});

// Things most people have heard of: film and TV, big events, famous schools and brands. Added December 29, 2026, for Trivia and Quick questions.
// Bian found the trivia too hard and about things few people care about. The daily game names its questions one by one in daily.js, so these aren't in it.
MORE.push({from: 9999,
land: {
  WY:['Jackson Hole'], SC:['Myrtle Beach'], MO:['Branson'], DE:['Rehoboth Beach'], CA:['Silicon Valley','Napa Valley'], NY:['the Hamptons','West Point, the Army’s academy'], MD:['the US Naval Academy'], CO:['the US Air Force Academy'],
  MA:['Harvard','Nantucket','the Basketball Hall of Fame'], CT:['Yale','the sports channel ESPN'], NJ:['Princeton'], VA:['the headquarters of the CIA'], OH:['the Pro Football Hall of Fame'], IL:['the shiny sculpture called the Bean'],
  AZ:['Tombstone, the Wild West town'], ID:['the college football field with blue turf']
},
makers: [
  ['Chick-fil-A','start','Georgia','GA','','Chick-fil-A'],
  ['Home Depot','start','Georgia','GA','','The Home Depot'],
  ['Waffle House','start','Georgia','GA','','Waffle House'],
  ['Buc-ee’s','start','Texas','TX','','Buc-ee’s'],
  ['Taco Bell','start','California','CA','','Taco Bell'],
  ['Google','start','California','CA','','Google'],
  ['Netflix','start','California','CA','','Netflix'],
  ['Facebook','start','Massachusetts','MA','','Facebook'],
  ['Costco','based','Washington','WA','','Costco'],
  ['Boeing','start','Washington','WA','','Boeing'],
  ['Tesla','based','Texas','TX','','Tesla, Inc.'],
  ['Chipotle','start','Colorado','CO','','Chipotle Mexican Grill'],
  ['Crocs','based','Colorado','CO','','Crocs'],
  ['Five Guys','start','Virginia','VA','','Five Guys'],
  ['Popeyes','start','Louisiana','LA','','Popeyes'],
  ['Culver’s','start','Wisconsin','WI','','Culver’s'],
  ['Crayola','based','Pennsylvania','PA','','Crayola'],
  ['the MoonPie','invented','Tennessee','TN','','Moon Pie']
],
fact: [
  ['Which state is Breaking Bad set in?','New Mexico','NM','','Breaking Bad'],
  ['Which state is Stranger Things set in?','Indiana','IN','','Stranger Things'],
  ['Which state is the ranch in the TV show Yellowstone in?','Montana','MT','','Yellowstone (American TV series)'],
  ['Which state is The Office set in?','Pennsylvania','PA','','The Office (American TV series)'],
  ['Which state is Parks and Recreation set in?','Indiana','IN','','Parks and Recreation'],
  ['Which state did Forrest Gump grow up in?','Alabama','AL','','Forrest Gump'],
  ['Which state is Dorothy from in The Wizard of Oz?','Kansas','KS','','The Wizard of Oz'],
  ['Which state did Superman grow up in?','Kansas','KS','','Smallville (comics)'],
  ['Which state is Twilight set in?','Washington','WA','','Twilight (novel series)'],
  ['Which state is The Sopranos set in?','New Jersey','NJ','','The Sopranos'],
  ['Which state is the house in Home Alone in?','Illinois','IL','','Home Alone'],
  ['Which state is Gone with the Wind set in?','Georgia','GA','','Gone with the Wind (film)'],
  ['Which state does The Walking Dead begin in?','Georgia','GA','','The Walking Dead (TV series)'],
  ['Which state is South Park in?','Colorado','CO','','South Park'],
  ['Which state is Family Guy set in?','Rhode Island','RI','','Family Guy'],
  ['Which state is Gilmore Girls set in?','Connecticut','CT','','Gilmore Girls'],
  ['Which state is the TV show Ozark set in?','Missouri','MO','','Ozark (TV series)'],
  ['Which state is Friday Night Lights set in?','Texas','TX','','Friday Night Lights (TV series)'],
  ['Which state is That ’70s Show set in?','Wisconsin','WI','','That ’70s Show'],
  ['Which state is Napoleon Dynamite set in?','Idaho','ID','','Napoleon Dynamite'],
  ['Which state is the movie The Notebook set in?','South Carolina','SC','','The Notebook'],
  ['Which state is Remember the Titans set in?','Virginia','VA','','Remember the Titans'],
  ['Which state is The Goonies set in?','Oregon','OR','','The Goonies'],
  ['Which state is “almost heaven” in “Take Me Home, Country Roads”?','West Virginia','WV','','Take Me Home, Country Roads'],
  ['Which state is the 1970s TV show Little House on the Prairie mostly set in?','Minnesota','MN','','Little House on the Prairie (TV series)'],
  ['Which state is The Help set in?','Mississippi','MS','','The Help (film)'],
  ['Which state is the hotel that inspired The Shining in?','Colorado','CO','','The Stanley Hotel'],
  ['Which state does Stephen King set most of his stories in?','Maine','ME','','Stephen King'],
  ['Which state did the family from The Sound of Music settle in?','Vermont','VT','','Trapp Family'],
  ['Which state is the 1996 movie Twister set in?','Oklahoma','OK','','Twister (1996 film)'],
  ['Which state is Lilo & Stitch set in?','Hawaii','HI','','Lilo & Stitch'],
  ['Which state is the 1995 movie Jumanji set in?','New Hampshire','NH','','Jumanji'],
  ['Which city is Friends set in?','New York City','NY','New York,NYC','Friends'],
  ['Which city is Full House set in?','San Francisco','CA','','Full House'],
  ['Which city is Cheers set in?','Boston','MA','','Cheers'],
  ['Which city is the movie Rocky set in?','Philadelphia','PA','Philly','Rocky'],
  ['Which city is The Golden Girls set in?','Miami','FL','','The Golden Girls'],
  ['Which city is Grey’s Anatomy set in?','Seattle','WA','','Grey’s Anatomy'],
  ['Which city is The Wire set in?','Baltimore','MD','','The Wire'],
  ['Which city is The Princess and the Frog set in?','New Orleans','LA','','The Princess and the Frog'],
  ['Which state is Burning Man held in?','Nevada','NV','','Burning Man'],
  ['Which state is Coachella held in?','California','CA','','Coachella'],
  ['Which state does Punxsutawney Phil predict the weather in on Groundhog Day?','Pennsylvania','PA','','Punxsutawney Phil'],
  ['Which state is the Iditarod sled dog race run in?','Alaska','AK','','Iditarod'],
  ['Which state is the Indy 500 raced in?','Indiana','IN','','Indianapolis 500'],
  ['Which state is the Daytona 500 raced in?','Florida','FL','','Daytona 500'],
  ['Which state is the big Sturgis motorcycle rally in?','South Dakota','SD','','Sturgis Motorcycle Rally'],
  ['Which state has the country’s biggest hot air balloon festival?','New Mexico','NM','','Albuquerque International Balloon Fiesta'],
  ['Which state is the men’s College World Series in baseball played in?','Nebraska','NE','','Men’s College World Series'],
  ['Which state is the Little League World Series played in?','Pennsylvania','PA','','Little League World Series'],
  ['Which city has the country’s best-known Mardi Gras?','New Orleans','LA','','Mardi Gras in New Orleans'],
  ['Which city is the music festival South by Southwest in?','Austin','TX','','South by Southwest'],
  ['Which city is Lollapalooza held in?','Chicago','IL','','Lollapalooza'],
  ['Which state’s motto is “Live Free or Die”?','New Hampshire','NH','','Live Free or Die'],
  ['Which small state are most of the biggest US companies registered in?','Delaware','DE','','Delaware General Corporation Law']
],
past: [
  ['Which city was the Titanic sailing to?','New York City','NY','New York,NYC','Titanic'],
  ['Which city held the 1996 Summer Olympics?','Atlanta','GA','','1996 Summer Olympics'],
  ['Which city held the 2002 Winter Olympics?','Salt Lake City','UT','','2002 Winter Olympics'],
  ['Which state was the “Miracle on Ice” hockey game of 1980 played in?','New York','NY','','Miracle on Ice'],
  ['Which state was Bill Clinton governor of before he was president?','Arkansas','AR','','Bill Clinton'],
  ['Which state was Ronald Reagan governor of before he was president?','California','CA','','Ronald Reagan'],
  ['Which state was George W. Bush governor of before he was president?','Texas','TX','','George W. Bush'],
  ['Which state was Barack Obama a senator for before he was president?','Illinois','IL','','Barack Obama'],
  ['Which state did Jimmy Carter grow peanuts in?','Georgia','GA','','Jimmy Carter']
]
});

// Trivia and Quick questions leave these out: too obscure, or dull. They stay in the lists above, because friends' links, saved answers and
// the daily game still use them. Each part only has to appear in the question.
const DULL = new RegExp(`Congaree|Voyageurs|Cuyahoga|Isle Royale|Great Basin|Door County|Mystic Seaport|Kenai Fjords|Cape Henlopen|Dover Air Force|Allen Fieldhouse|Truman|Natchez|Fort Mandan|Doorly|Catoosa|Tahlequah
Guthrie|Killington|Taliesin|highest elevation|capital has the fewest|Canadian provinces|borders eight|most counties|fewest counties|smallest by area|inside Appalachia|center of North America|shortest ocean|one-house
Vermont from New Hampshire|Hells Canyon|Iowa from Nebraska|Amarillo|east of the Mississippi has|Rose City|Cream City|City of Oaks|Bluff City|Circle City|Insurance Capital|Rubber Capital|Cowtown|Amistad|Ruby Ridge|Tippecanoe|Clatsop
Bretton Woods|Arbor Day|Ringling|Sand Creek|Brown family|Roger Williams|Freedom Summer|Wilderness Road|Green Mountain Boys|Kent State|Wounded Knee|Antietam|Wild Bill|runza|coffee milk|pepperoni roll|fry sauce|sugar cream|she-crab
white barbecue|made with mustard|comeback sauce|toasted ravioli|marionberries|hops\\?|catfish|tart cherries|mushrooms|turkeys|most honey|most rice|Eli Lilly|DuPont|Albertsons|JCPenney|Barq|Burton|CVS`.replace(/\n/g, '|'));
// Wrong answers for the trivia whose answer is not a state: three from the first line that has the right one. Those before the colon are for one question.
const LURES = `biggest city in the US: Chicago, Houston, Philadelphia
highest elevation: Denver, Cheyenne, Salt Lake City
capital has the fewest: Pierre, Augusta, Frankfort
Hells Canyon: Columbia River, Colorado River, Missouri River
Vermont from New Hampshire: Hudson River, Merrimack River, Delaware River
Cowtown: Dallas, Houston, Austin
City of Oaks: Charlotte, Richmond, Atlanta
Circle City: Columbus, Cincinnati, St. Louis
Rubber Capital: Pittsburgh, Detroit, Toledo
Insurance Capital: Boston, New York City, Des Moines
farthest north: Olympia, Augusta, Bismarck
farthest south: Tallahassee, Austin, Baton Rouge
capital has the most people: Austin, Denver, Boston
California city was wrecked: Los Angeles, San Diego, Sacramento
bus boycott: Birmingham, Atlanta, Memphis
deep-dish: New York City, Philadelphia, St. Louis
Gateway to the West: Memphis, Dallas, Chicago
Titletown: Milwaukee, Pittsburgh, Chicago
Biggest Little City: Las Vegas, Atlantic City, Tulsa
Mardi Gras: Miami, Nashville, Charleston
Winter Olympics: Denver, Reno, Anchorage
Summer Olympics: Chicago, Dallas, Miami
letter not in: X, Z, J
lowest point: New Orleans, the Everglades, the Grand Canyon
Denali, Mount Whitney, Pikes Peak, Mount Rainier, Mount Hood
Lake Superior, Lake Michigan, Lake Huron, Lake Erie, Lake Ontario
Crater Lake, Lake Tahoe, Great Salt Lake, Lake Champlain, Lake Mead
Mississippi River, Missouri River, Ohio River, Colorado River, Columbia River, Hudson River, Potomac River, Rio Grande, Delaware River
Rocky Mountains, Appalachian Mountains, Ozarks, Black Hills, Sierra Nevada
Yellowstone, Yosemite, Great Smoky Mountains, Grand Canyon, Zion
France, Spain, Britain, Mexico
Hawaii, Maui, Long Island, Kodiak
Bering Strait, Straits of Mackinac, Strait of Juan de Fuca, Strait of Gibraltar
Aleutian Islands, Florida Keys, Outer Banks, San Juan Islands
Chesapeake Bay, San Francisco Bay, Tampa Bay, Delaware Bay
Niagara Falls, Multnomah Falls, Yosemite Falls, Shoshone Falls
New York City, Los Angeles, Chicago, Philadelphia, Boston, Miami, Seattle, San Francisco, New Orleans, Nashville, Detroit, Denver, Atlanta, Dallas, Houston, Las Vegas, Austin, Memphis, Pittsburgh, St. Louis, Kansas City, Baltimore, Milwaukee, Cleveland, Louisville, San Diego, Portland, Phoenix`.split('\n');
