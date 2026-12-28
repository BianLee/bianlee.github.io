// Lists of facts added since launch, in batches. Most questions are made from these by game.js; the ones written out in full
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
  ['Which Great Lake is the smallest by area?','Lake Ontario','NY','','Great Lakes'],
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
});
