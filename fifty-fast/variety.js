// More ways to ask about what the game already knows, so that a mode seldom repeats itself: the same facts turned round, asked about a photo
// or a shape, or put side by side. bank.js calls Variety() once with the data and mixes these into the rounds of the modes that were there.
//
// A question made here carries mix: the name of its list below. What goes with it (wrong answers, the city for the dot on the map, a line for
// the result, the older question it came from) is looked up with of(c), so that a saved game or a friend's link needs only the question.
// Every list follows from the data files and never from chance, and is made the first time something needs it. The daily game asks none of these.

// Wrong answers for the questions on Learn cards whose answer is not a state, as "words only that question has: three wrong answers".
// A card's question without a line here is asked only in the test at the end of its topic.
const CARD_LURES = `longest river in the US: Mississippi River, Colorado River, Yukon River
Ohio River start: Cincinnati, Louisville, Cleveland
border between Texas and Mexico: Colorado River, Red River, Pecos River
through the Grand Canyon: Rio Grande, Snake River, Green River
Washington from Oregon: Snake River, Yukon River, Willamette River
crosses Alaska from Canada: Columbia River, Snake River, Mackenzie River
Tennessee River start: Nashville, Memphis, Chattanooga
past Albany and New York City: Delaware River, Potomac River, Connecticut River
cuts Hells Canyon: Columbia River, Colorado River, Missouri River
Texas from Oklahoma: Rio Grande, Arkansas River, Mississippi River
Great Lake is entirely: Lake Erie, Lake Huron, Lake Ontario
deepest lake: Lake Tahoe, Lake Superior, Lake Michigan
between California and Nevada: Lake Mead, Crater Lake, Lake Powell
between New York and Vermont: Lake Ontario, Lake George, Lake Placid
highest mountain in the US: Mount Whitney, Mount Rainier, Pikes Peak
highest state capital: Denver, Cheyenne, Salt Lake City
nearer to San Diego: San Antonio, Lubbock, Laredo
biggest in Alabama: Montgomery, Mobile, Tuscaloosa
circus owner: Charles Ringling, Buffalo Bill, Harry Houdini
brought the Pilgrims: Santa Maria, Nina, Amistad
Independence Hall in: Boston, Washington, D.C., New York City
win at Yorktown: Russia, Sweden, Canada
fort did the Civil War begin: Fort Knox, Fort McHenry, Fort Ticonderoga
color was the famous spike: Silver, Red, Black
Custer’s last stand: Yellowstone River, Missouri River, Snake River
San Francisco after the 1906: A flood, A tornado, A landslide
code name of the first atomic: Manhattan, Overlord, Apollo
marchers from Selma: Birmingham, Mobile, Huntsville
sent soldiers to protect: Kennedy, Truman, Lyndon Johnson
National Civil Rights Museum: Atlanta, Birmingham, Washington, D.C.
Apollo 11’s Mission Control: Orlando, Huntsville, Los Angeles
St. Helens erupt and lose: 1959, 1969, 1994
Idaho’s potato country: Columbia River, Missouri River, Colorado River
Washington’s apple country: Rockies, Sierra Nevada, Ozarks
flooding the field: Blueberry, Strawberry, Raspberry
syrup boiled down from: Honey, Leaves, Bark
flooded fields in eastern Arkansas: Wheat, Corn, Barley
Maryland’s blue crabs: Delaware Bay, Tampa Bay, San Francisco Bay
whiskey is mostly made in Kentucky: Scotch, Canadian whisky, Irish whiskey
both red and green chile: Easter, Halloween, Thanksgiving
left out of the first cheesesteaks: Beef, The roll, Onions
first Starbucks open: Portland, San Francisco, Vancouver
Coca-Cola invented in: New York City, Charlotte, Dallas
Walmart run from: Little Rock, Fayetteville, Hot Springs
down the West Coast: Interstate 95, Interstate 10, Interstate 90
even-numbered interstates: North and south, Around cities, Any way
other multiple of ten: Interstate 40, Interstate 70, Interstate 80
35W run through: Houston, San Antonio, El Paso
sold the US the Louisiana: Spain, Great Britain, Mexico
Oregon border with: Russia, Spain, France
gave up California: Spain, Russia, France
sold Alaska: Great Britain, Canada, Japan
island in San Francisco Bay: Sing Sing, San Quentin, Folsom
hills is Mount Rushmore: Ozarks, Green Mountains, Badlands
city is the Alamo: Houston, Austin, Dallas
city is the Space Needle: Portland, San Francisco, Denver
city is the Liberty Bell: Boston, Washington, D.C., New York City
city is Graceland: Nashville, New Orleans, Atlanta
president lived at Monticello: George Washington, Abraham Lincoln, James Madison
Biltmore Estate: Rockefeller, Carnegie, Astor
Cape Hatteras Lighthouse on: Florida Keys, Sea Islands, Thousand Islands
did Chimney Rock guide: Santa Fe Trail, Appalachian Trail, Trail of Tears
city is the Kentucky Derby: Lexington, Frankfort, Bowling Green
Brickyard on Memorial Day: Daytona 500, Kentucky Derby, Boston Marathon
team plays at Fenway: Yankees, Cubs, Phillies
Rock and Roll Hall of Fame in: Memphis, Detroit, Nashville
banned on Mackinac: Bicycles, Boats, Horse carts
Atlantic City’s street names: Clue, Risk, The Game of Life
Rhode Island’s famous mansions: Providence, Pawtucket, Warwick
south of Cape Cod: Long Island, Block Island, Mount Desert Island
Charles W. Morgan: Walruses, Sharks, Dolphins
Las Vegas Strip in: Henderson, Reno, Summerlin
Field of Dreams: Football, Basketball, Golf
Dearborn, Michigan: Chrysler, General Motors, Tesla
Harley-Davidson make: Tractors, Boats, Bicycles
Austin, Minnesota: Tuna, Vienna sausage, Corned beef
started in Wichita: Domino’s, Papa Johns, Little Caesars
did Wendy’s start: Cleveland, Chicago, Kansas City
New Bern: Coca-Cola, Dr Pepper, RC Cola
Hastings, Nebraska: Gatorade, Tang, Hawaiian Punch
meat is in Buffalo wings: Bison, Beef, Turkey
San Bernardino: Burger King, Wendy’s, In-N-Out Burger
Quincy, Massachusetts: Krispy Kreme, Tim Hortons, Winchell’s
famous Nike sole: Cheese grater, Rolling pin, Potato masher
based in Baltimore: Nike, Reebok, New Balance
Burlington, Vermont?: Häagen-Dazs, Breyers, Blue Bell
Waco, Texas: Coca-Cola, 7 Up, Mountain Dew
Lynchburg, Tennessee: Jim Beam, Maker’s Mark, Wild Turkey
L.L.Bean from: Bangor, Portland, Bar Harbor
John Deere make in 1837: Tractor, Wagon, Cotton gin
Apple based in: Palo Alto, San Jose, Mountain View
chain started in Bridgeport: Quiznos, Jimmy John’s, Arby’s
Netflix send by mail: Books, CDs, Video games
open day and night: Chick-fil-A, Cracker Barrel, Zaxby’s
on the Buc-ee’s sign: Bear, Armadillo, Longhorn
named after Glen Bell: Bell Pepper’s, Wendy’s, Pizza Hut
William Boeing build: Car, Rocket, Submarine
burrito chain: Taco Bell, Qdoba, Del Taco
Five Guys mostly sell: Pizza, Tacos, Chicken
Popeyes known for: Beef, Shrimp, Pork
Culver’s known for: Snow cones, Popsicles, Frozen yogurt
Crayola make: Pencils, Paper, Toy cars
in a MoonPie: Peanut butter, Whipped cream, Jelly
almond bloom: Butterflies, Ladybugs, Ants
California’s wine grapes: Death Valley, Silicon Valley, San Fernando Valley
had been a peanut farmer: Bill Clinton, Lyndon Johnson, Harry Truman
Vidalia, Georgia: Carrots, Potatoes, Peppers
around Lubbock: Oranges, Potatoes, Rice
National Cherry Festival: Detroit, Grand Rapids, Lansing
North Carolina’s state vegetable: Corn, Cucumber, Cabbage
Morton, Illinois: Cherry, Apple, Pecan
farm bird does Minnesota: Chickens, Ducks, Geese
is a marionberry: Blueberry, Strawberry, Cranberry
around Carlin: Tin, Lead, Iron
is Napa Valley known for: Oranges, Movies, Computers
real Key lime pie: Green, White, Orange
fish is ahi: Salmon, Cod, Mahi-mahi
streetlights in Hershey: Ice cream cones, Peanut butter cups, Chocolate bars
soft chocolate cakes: MoonPie, Boston cream pie, Black and white cookie
Avery Island: Sriracha, Frank’s RedHot, Cholula
Cereal City: Kalamazoo, Flint, Ann Arbor
Utah’s fry sauce: Mustard, Ranch dressing, Hot sauce
Charleston, South Carolina known: Clam chowder, Gumbo, Tomato soup
into Boston Harbor: Coffee, Sugar, Rum
founded New Amsterdam: England, France, Sweden
Washington attack after: Boston, Philadelphia, New York City
Clark trying to reach: Atlantic, Arctic, Gulf of Mexico
people of the California gold rush: Raiders, Rams, Chargers
led the Mormon pioneers: Joseph Smith, Daniel Boone, Kit Carson
did John Brown raid: Gettysburg, Richmond, Appomattox
Pony Express out of business: Telephone, Airplane, Radio
general took Vicksburg: Lee, Sherman, Custer
reach at the end of his march: Atlanta, Charleston, Mobile
holiday began in Galveston: Labor Day, Memorial Day, Flag Day
right did Wyoming give: Free land, Free college, Free train rides
said to have built first, in 1885: Shopping mall, Baseball park, Drive-in theater
O.K. Corral in: Tucson, Dodge City, Deadwood
covers the Statue of Liberty: Bronze, Iron, Silver
sneaked in early: Forty-niners, Hoosiers, Tar Heels
last queen of Hawaii: Moana, Pocahontas, Sacagawea
Scopes tried for: Astronomy, Slavery, Communism
president was killed in Dallas: Lincoln, McKinley, Garfield
Exxon Valdez spill: Coal, Grain, Chemicals
hurricane flooded: Andrew, Sandy, Harvey
bloodiest single day: Gettysburg, Bunker Hill, Shiloh
first Black pilots: Buffalo Soldiers, Rough Riders, Navajo Code Talkers
farm was Woodstock: Corn farm, Horse farm, Apple farm
Hindenburg filled with: Helium, Oxygen, Hot air
Pennsylvania power plant: Hoover Dam, Limerick, Indian Point
Buddy Holly’s crash: Peggy Sue, Hotel California, Yesterday
people plant on Arbor Day: Corn, Flowers, Potatoes
ship did African captives: Mayflower, Titanic, Lusitania
Green Mountain Boys?: Paul Revere, John Hancock, Benedict Arnold
Wilderness Road go through: Donner Pass, South Pass, Brenner Pass
Kent State students: World War II, Korean War, Iraq War
did the Titanic hit: Another ship, A reef, A whale
Jimmy Carter grow: Peaches, Oranges, Rice
view from Pikes Peak: The Star-Spangled Banner, This Land Is Your Land, Yankee Doodle
Bonneville Salt Flats: Prize horses, Gold, Water rights
rocks of Sedona: Copper, Gold, Zinc
highest point in Oregon: Mount St. Helens, Mount Rainier, Mount Shasta
Multnomah Falls in: Snake River, Colorado River, Missouri River
reptile lives in the Okefenokee: Komodo dragon, Iguana, Sea turtle
cabin at Walden Pond: Mark Twain, Ernest Hemingway, Stephen King
next to Bar Harbor: Shenandoah, Everglades, Yellowstone
many Finger Lakes: 5, 8, 20
in Daytona Beach every February: Indy 500, Kentucky Derby, Super Bowl
95 miles from Key West: Mexico, Jamaica, Haiti
Harbour Town: Tennis, Surfing, Polo
side of Door County: Lake Superior, Lake Erie, Lake Huron
Bagnell Dam: Lake Mead, Table Rock Lake, Lake Powell
lake in New Hampshire: Lake Champlain, Lake Placid, Lake George
Cape Henlopen and Cape May: Chesapeake Bay, Massachusetts Bay, Tampa Bay
battleship is a memorial: USS Missouri, USS Constitution, USS Alabama
mined in Aspen: Tin, Iron, Uranium
used at Sun Valley: Gondola, Rope tow, Escalator
family that settled in Stowe: Mary Poppins, Annie, The Music Man
trappers mean by a: Cave, Lake, Mine
are the Hamptons on: Staten Island, Manhattan, Coney Island
Nantucket hunt: Walruses, Tuna, Sharks
Rehoboth Beach on: Pacific, Arctic, Indian
Hollywood Sign say: Movieland, Los Angeles, Beverly Hills
Times Square named: Time magazine, The Washington Post, The Wall Street Journal
Willis Tower first: John Hancock Center, Trump Tower, Empire State Building
Pentagon and Washington: Hudson River, James River, Delaware River
vault at Fort Knox: Silver, Diamonds, Dollar bills
without paying sales tax: Cars, Furniture, Toys
palace in Mitchell: Wheat, Wool, Stone
plays at Lambeau: Chicago Bears, Minnesota Vikings, Detroit Lions
Hall of Fame in Cooperstown: Football, Basketball, Hockey
Star-Spangled Banner”: Thomas Jefferson, Benjamin Franklin, John Philip Sousa
old Virginia capital: Jamestown, Alexandria, Charlottesville
Red Rocks Amphitheatre just: Phoenix, Salt Lake City, Las Vegas
Roswell, New Mexico known: Hot springs, Ghosts, Dinosaurs
Rocket City: Birmingham, Mobile, Montgomery
Blue Whale of Catoosa?: Oregon Trail, Lincoln Highway, Route 1
Wyatt Earp and Bat: Wichita, Topeka, Abilene
oldest part of New Orleans: Garden District, Bourbon Row, Old Town
Clarksdale: Bluegrass, Polka, Opera
designed Fallingwater: Frank Gehry, I. M. Pei, Gustave Eiffel
moved to Arizona: Tower Bridge, Westminster Bridge, Abbey Road
copy of Stonehenge: Corn, Ice, Tires
Notre Dame’s teams: Boilermakers, Hoosiers, Wolverines
state park in Arkansas: Rubies, Emeralds, Sapphires
longest oval: Daytona, Bristol, Darlington
Stone Mountain near: Denver, Charlotte, Nashville
Whose bus: Martin Luther King Jr., Willie Nelson, Elvis Presley
named Camp David: Franklin Roosevelt, Richard Nixon, Ronald Reagan
Independence, Missouri: Abraham Lincoln, Dwight Eisenhower, Andrew Jackson
real name of the Bean: Silver Drop, The Mirror, Sky Pebble
Langley, Virginia: FBI, NSA, Secret Service
mountains is Branson: Rockies, Black Hills, Smokies
mined at Tombstone: Aluminum, Iron, Tin
Breaking Bad set: Phoenix, El Paso, Santa Fe
Stranger Things set: Springfield, Riverdale, Sunnydale
ranch in the TV show Yellowstone: Ewing, Cartwright, Ingalls
The Office set in: Pittsburgh, Allentown, Harrisburg
Forrest Gump’s bench: Mobile, Charleston, Atlanta
did Superman grow up: Gotham, Metropolis, Pleasantville
Twilight set in: Spokane, Olympia, Tacoma
Tony Soprano: Holland Tunnel, Fort McHenry Tunnel, Midtown Tunnel
Home Alone fly: London, Miami, Rome
burns in Gone: Savannah, Augusta, Macon
Estes Park: Plaza Hotel, Overlook Hotel, Grand Hotel
is a quahog: Lobster, Crab, Shark
Gilmore Girls: Harvard, Princeton, Brown
Friday Night Lights about: Baseball, Rodeo, Basketball
Happy Days set: Chicago, Detroit, Cleveland
Notebook filmed: Myrtle Beach, Columbia, Greenville
Titans set in: Richmond, Norfolk, Roanoke
Goonies set in: Portland, Eugene, Salem
sang “Take Me Home: Johnny Cash, Willie Nelson, Dolly Parton
Little House show: Duluth, Rochester, St. Cloud
The Help set: Biloxi, Tupelo, Natchez
Derry based on: Portland, Augusta, Bar Harbor
from The Sound of Music leave: Germany, Switzerland, Sweden
flies past the truck: Pig, Horse, Sheep
Stitch set on: Maui, Oahu, Molokai
game is Jumanji: Video game, Card game, Word game
coffee shop in Friends: Café Nervosa, The Bronze, Luke’s Diner
opening of Full House: Pink Palaces, Row Homes, Lombard Ladies
place is Cheers: Bowling alley, Diner, Hotel
does Rocky do: Wrestling, Karate, Football
Golden Girls eat: Ice cream, Apple pie, Brownies
show Frasier: Boston, San Francisco, Denver
creator of The Wire: The Washington Post, The New York Times, Chicago Tribune
Princess and the Frog called: Ariel, Moana, Belle
Burning Man held in: Mojave Desert, Sonoran Desert, Painted Desert
Coachella held: Fresno, San Diego, Anaheim
six more weeks: A snowflake, Another groundhog, A robin
Iditarod end: Juneau, Fairbanks, Sitka
Indy 500 drink: Champagne, Orange juice, Water
before the big track: Grass, Ice, Gravel
rally in Sturgis: Horses, Bicycles, Tractors
hot air balloon festival?: Reno, Phoenix, Denver
Women’s College World: Baseball, Soccer, Volleyball
sport is Little League: Football, Soccer, Hockey
Mardi Gras floats: Candy canes, Flowers, Hats
South by Southwest in: Dallas, Houston, San Antonio
Lollapalooza held: Lincoln Park, Millennium Park, Wrigley Field
Olympic flame in Atlanta: Mike Tyson, George Foreman, Joe Frazier
Winter Olympics return: 2028, 2030, 2038
Miracle on Ice” played: Saratoga Springs, Cooperstown, Ithaca
invented in Springfield: Baseball, Football, Golf
Boise State’s football: Orange, Red, Purple
Bristol, Connecticut: CNN, MTV, The Weather Channel
academy in Annapolis: Army, Air Force, Coast Guard
Zuckerberg start: Google, Twitter, YouTube
scientist lived in Princeton: Isaac Newton, Stephen Hawking, Marie Curie
at the top of Texas: The Bootheel, The Crown, The Chimney
counties does Delaware: 8, 14, 21
Louisiana call its: Boroughs, Districts, Wards
nickname of the island of Hawaii: The Garden Isle, The Valley Isle, The Friendly Isle
across the Bering: Japan, China, Norway
farthest south in the lower 48: Tallahassee, Baton Rouge, Phoenix
city is the biggest state: Tucson, Mesa, Scottsdale
rain away from Nevada: Rocky Mountains, Ozarks, Appalachian Mountains
from Alabama to Maine: Rocky Mountains, Ozarks, Cascades
provinces does Montana: 1, 2, 5
Vermont and New Hampshire: Hudson River, Merrimack River, Delaware River
covers the least: Lake Erie, Lake Huron, Lake Michigan
falls at Niagara: Bridal Veil Falls, American Falls, Multnomah Falls
west of Denver: Appalachian Mountains, Cascades, Sierra Nevada
hilly region is Branson: Black Hills, Hill Country, Badlands
Delaware, Maryland and Virginia: Cape Cod, Olympic, Outer Banks
center of North America: Minot, Bismarck, Fargo
children’s Christmas: North Pole, Bethlehem, Snowflake
Akron, Ohio: Michelin, Pirelli, Yokohama`;
// More about each state’s capitol, besides the question on its Learn card. Each has to fit one state only. From the same sources as the cards.
const CAPITOL_CLUES = `AL: Which state’s capitol was the Confederacy’s first?
AK: Which state’s capitol has front columns of marble from Prince of Wales Island?
AZ: Which state’s capitol has a winged goddess for a weather vane?
CA: Which state’s capitol keeps two chairs in its Senate that are never used?
CO: Which state’s capitol used up the world’s known supply of rose onyx?
CT: Which state’s capitol stands beside Bushnell Park?
DE: Which state has the only capitol in the Colonial Revival style, in red brick?
FL: Which state’s old capitol has red and white striped awnings?
GA: Which state’s capitol has a statue called Miss Freedom on top?
HI: Which state’s capitol was built with a pool around it that stands for the ocean?
ID: Which state’s capitol is built of sandstone from nearby Table Rock?
IL: Which state’s capitol did without its lamp statues because lawmakers found them too lightly dressed?
IN: Which state’s capitol had electric wiring before its city had a power grid?
IA: Which state’s capitol has a law library with four stories of balconies?
KS: Which state’s capitol has an archer on its dome, aiming at the North Star?
KY: Which state’s capitol has a giant clock made of flowers behind it?
LA: In which state’s capitol was Huey Long shot in 1935? Which state’s capitol has front steps carved with the names of the states?
ME: Which state’s capitol is built of granite from Hallowell?
MD: In which state’s capitol did George Washington resign from the army in 1783? Which state’s capitol has the largest wooden dome in the US built without nails?
MA: Which state’s capitol is home to the Sacred Cod? Which state’s gold dome was painted gray in World War II?
MI: Which state’s capitol, opened in 1879, has a dome and wings modeled on the US Capitol’s?
MN: Which state’s capitol has the largest self-supported marble dome after St. Peter’s in Rome?
MS: Which state’s capitol opened in 1903 with 4,750 electric lights?
MO: Which state’s capitol has murals by Thomas Hart Benton in its House Lounge?
MT: Which state’s capitol was a model for South Dakota’s?
NE: Which state’s capitol is a tower you can see from 20 miles away on the plains?
NV: Which state’s lawmakers moved out of their capitol in 1971, after 100 years?
NH: Which state has the oldest capitol where both houses still meet in their original rooms?
NJ: Which state’s capitol, begun in 1792, stands near the Delaware River?
NM: Which state’s capitol is shaped like the sun symbol on its flag?
NY: Which state’s capitol was meant to have a dome, but it was never finished?
NC: Which state’s capitol lost its lawmakers in 1963 but kept its governor?
ND: Which state’s capitol burned down in December 1930?
OH: Which state’s capitol is built of limestone dug beside the Scioto River?
OK: Which state’s capitol stands on top of an oil field?
OR: Which state’s capitol was finished in 1938, after fires had destroyed two before it?
PA: Which state’s capitol has a dome of bright green tiles?
RI: Which state’s capitol has the fourth largest self-supported marble dome in the world?
SC: Which state’s capitol was shelled by Sherman’s army while it was half built?
SD: Which state’s capitol was given features of Montana’s?
TN: Which state’s capitol has President James K. Polk’s tomb on its grounds?
TX: Which state has the largest capitol by floor space? Which state’s capitol is built of sunset red granite?
UT: Which state’s capitol rests on 265 supports that protect it from earthquakes?
VT: Which state’s capitol has a statue of Ethan Allen at its front door?
VA: Which state’s capitol is modeled on a Roman temple in France?
WA: Which state’s capitol looks out at Puget Sound and the Olympic Mountains?
WV: Which state’s capitol faces the Kanawha River?
WI: Which state’s capitol has a statue on top with a badger on her helmet?
WY: Which state’s capitol hosted the meetings that wrote votes for women into its constitution?`;
// What the photos in State photos show, for "What is this?". Those with no name most people would know are left out.
const SIGHT_NAMES = {cahokia: 'Cahokia Mounds', taughannock: 'Taughannock Falls', 'looking-glass-falls': 'Looking Glass Falls', 'grandfather-mountain': 'Grandfather Mountain', 'lincoln-birthplace': 'Abraham Lincoln’s birthplace', montauk: 'Montauk Point Lighthouse', chrysler: 'Chrysler Building',
  'milwaukee-art': 'Milwaukee Art Museum', 'big-manitou': 'Big Manitou Falls', 'ha-ha-tonka': 'Ha Ha Tonka Castle', 'elvis-birthplace': 'Elvis Presley’s birthplace', 'fort-union': 'Fort Union Trading Post', 'lake-willoughby': 'Lake Willoughby', 'camels-hump': 'Camel’s Hump', 'garden-of-gods': 'Garden of the Gods', 'providence-canyon': 'Providence Canyon', 'perrine-bridge': 'Perrine Bridge', causeway: 'Lake Pontchartrain Causeway', 'gay-head': 'Gay Head Cliffs', tahquamenon: 'Tahquamenon Falls', 'lift-bridge': 'Aerial Lift Bridge', 'paterson-falls': 'Paterson Great Falls', 'cathedral-gorge': 'Cathedral Gorge',
  'gillette-castle': 'Gillette Castle', 'windsor-ruins': 'Windsor Ruins', 'mushroom-rock': 'Mushroom Rock', 'elephant-rocks': 'Elephant Rocks', 'salem-sue': 'Salem Sue', 'blackwater-falls': 'Blackwater Falls', 'independence-rock': 'Independence Rock', 'tallulah-gorge': 'Tallulah Gorge', 'navy-pier': 'Navy Pier', 'crazy-horse': 'Crazy Horse Memorial', sunsphere: 'Sunsphere', 'cadillac-ranch': 'Cadillac Ranch', 'stone-arch': 'Stone Arch Bridge', 'redfish-lake': 'Redfish Lake',
  'fly-geyser': 'Fly Geyser', 'notre-dame': 'University of Notre Dame', dartmouth: 'Dartmouth College', princeton: 'Princeton University',
  'burnside-bridge': 'Burnside’s Bridge', 'turner-falls': 'Turner Falls', 'hampton-beach': 'Hampton Beach', 'mount-scott': 'Mount Scott', chocorua: 'Mount Chocorua', antelope: 'Antelope Canyon', breakers: 'The Breakers', 'fort-sumter-now': 'Fort Sumter', 'painted-ladies': 'Painted Ladies', shiprock: 'Shiprock', snoqualmie: 'Snoqualmie Falls', 'twain-house': 'Mark Twain’s home', 'mount-vernon': 'George Washington’s home',
  'cumberland-falls': 'Cumberland Falls', 'seneca-rocks': 'Seneca Rocks', 'valley-of-fire': 'Valley of Fire', ryman: 'Ryman Auditorium', gettysburg: 'Gettysburg battlefield', 'state-AL': 'Edmund Pettus Bridge', 'also-AL': 'USS Alabama', 'state-AK': 'Mendenhall Glacier', denali: 'Denali', 'horseshoe-bend': 'Horseshoe Bend', 'grand-canyon': 'Grand Canyon', 'monument-valley': 'Monument Valley',
  'state-CA': 'Golden Gate Bridge', hollywood: 'Hollywood Sign', 'state-CO': 'Maroon Bells', 'mesa-verde': 'Mesa Verde', 'red-rocks': 'Red Rocks Amphitheatre', 'state-FL': 'Seven Mile Bridge', everglades: 'Everglades', apollo: 'Apollo 11',
  okefenokee: 'Okefenokee Swamp', 'state-HI': 'Na Pali Coast', 'diamond-head': 'Diamond Head', 'mauna-loa': 'Mauna Loa', 'state-ID': 'Shoshone Falls', craters: 'Craters of the Moon', 'state-IL': 'Wrigley Field', 'also-IL': 'Abraham Lincoln’s home',
  'state-IN': 'Indianapolis Motor Speedway', 'also-IA': 'American Gothic house', 'state-KY': 'Churchill Downs', 'mammoth-cave': 'Mammoth Cave', 'fort-knox': 'Fort Knox', 'state-LA': 'St. Louis Cathedral', 'also-MD': 'Chesapeake Bay Bridge',
  'state-MA': 'Fenway Park', 'state-MI': 'Mackinac Bridge', 'also-MI': 'Pictured Rocks', 'mall-of-america': 'Mall of America', 'state-MO': 'Gateway Arch', 'state-NE': 'Chimney Rock', 'sky-las-vegas': 'Las Vegas Strip',
  'also-NJ': 'Lucy the Elephant', 'state-NM': 'White Sands', 'also-NM': 'Taos Pueblo', 'state-NY': 'Statue of Liberty', canada: 'Niagara Falls', 'times-square': 'Times Square', cooperstown: 'Baseball Hall of Fame', 'state-NC': 'Cape Hatteras Lighthouse',
  'also-NC': 'Biltmore House', wright: 'Wright Brothers monument', 'state-OH': 'Rock and Roll Hall of Fame', 'blue-whale': 'Blue Whale of Catoosa', 'state-OR': 'Haystack Rock', 'crater-lake': 'Crater Lake', 'mount-hood': 'Mount Hood', multnomah: 'Multnomah Falls',
  'state-PA': 'Liberty Bell', 'independence-hall': 'Independence Hall', 'state-SC': 'Angel Oak', 'state-SD': 'Mount Rushmore', badlands: 'Badlands', 'corn-palace': 'Corn Palace', 'state-TN': 'Graceland', 'also-TN': 'Parthenon copy', 'state-TX': 'River Walk',
  alamo: 'The Alamo', 'state-UT': 'Delicate Arch', bryce: 'Bryce Canyon', zion: 'Zion Canyon', bonneville: 'Bonneville Salt Flats', 'state-VA': 'Monticello', 'also-VA': 'Natural Bridge', pentagon: 'The Pentagon', 'state-WA': 'Mount Rainier',
  'st-helens': 'Mount St. Helens', 'sky-seattle': 'Space Needle', 'state-WV': 'New River Gorge Bridge', lambeau: 'Lambeau Field', 'state-WY': 'Devils Tower', teton: 'Grand Teton', yellowstone: 'Grand Prismatic Spring',
  'central-high': 'Little Rock Central High', 'petrified-forest': 'Petrified Forest', 'joshua-tree': 'Joshua Tree', 'sand-dunes': 'Great Sand Dunes', daytona: 'Daytona Beach', 'dry-tortugas': 'Fort Jefferson', ocmulgee: 'Ocmulgee Mounds',
  'fort-mchenry': 'Fort McHenry', katahdin: 'Mount Katahdin', bighorn: 'Little Bighorn battlefield', congaree: 'Congaree', lorraine: 'Lorraine Motel', 'rio-grande': 'Santa Elena Canyon',
  'great-salt-lake': 'Great Salt Lake', arches: 'Landscape Arch', jamestown: 'Jamestown Settlement'};
// Well-known cities with a namesake that is well known too, so nobody is asked to find the state of one on the whole map.
// Friend links made while they still were keep working.
const TWICE = ['Portland', 'Kansas City', 'Wilmington', 'Rochester', 'Lafayette', 'Roswell', 'Bowling Green', 'Burlington'];
// Sights that share their name with towns in many states, so they are never offered as a wrong answer to "Which of these is in ...?"
const TOWNS_TOO = /^(Cooperstown|Gettysburg|Princeton|Harvard|Yale|Monticello|Branson|The Alamo|Mount (Vernon|Washington|Rainier))$/i;
// Kinds of sight, so that the wrong answers are the same kind of thing as the right one: lakes stand against lakes. The first match counts.
// The first WILD kinds are nature, which helps out where a kind has fewer than four.
const SIGHT_KINDS = [/Bridge$|Causeway$/, /^Lake | Lake$/, /Falls$/, /Sands$|Dunes$|Flats$|Craters|Petrified|Joshua/, /Everglades|Swamp|Congaree|Glacier|Geyser$|Spring$/, /Coast$|Cliffs$|Pictured|Haystack/,
  /Canyon|Gorge$|Bend$|Badlands|Cave$|Mesa/, /^Mount|Crazy Horse|Denali|Mauna|Diamond|Teton|Maroon|Camel|Mountain$/, /Rocks?$|Red Rocks|Delicate|Landscape|Valley|Gods$|Devils|Shiprock/,
  /Lighthouse$|Head Light$/, /Gateway|Needle|Sunsphere|Statue|Chrysler/, /Castle$|Ruins$|Biltmore/, /\b[Hh]ouse$|home$|birthplace$|Monticello|Graceland|Breakers|Ladies/, /Field$|Park$|Speedway|Downs$/, /Cathedral|Pueblo|Hall$|Pentagon|Hall of Fame|Parthenon|Auditorium|Museum$/,
  /University|College|High$/, /^Fort |Alamo/, /battlefield|Settlement|monument$|Mounds|USS|Motel/, /Sue$|Elephant|Whale|Cadillac|Palace/, /Beach$|Pier$|Walk$|Strip$|Square$/, /./], WILD = 9;

// Wrong answers in practice for trivia that would otherwise offer something nobody would pick, such as Tennessee for the longest coast. As in LURES, which the daily game keeps.
const CLOSER = `lower 48 states has the longest: California, Texas, Louisiana
state has the longest coastline: California, Florida, Hawaii
Which state has the most people?: Texas, Florida, New York
state has the most national parks: Alaska, Utah, Colorado
What is the largest state: Texas, California, Montana
second-largest state: California, Montana, New Mexico
grows the most oranges: Florida, Texas, Arizona
the Mississippi River start: Wisconsin, North Dakota, Michigan
made up entirely of islands: Alaska, Florida, Rhode Island
tea into in 1773: New York City, Philadelphia, Charleston
Christmas night in 1776: Hudson River, Potomac River, Connecticut River
west side of Manhattan: East River, Delaware River, Connecticut River
separates Texas from Mexico: Colorado River, Red River, Pecos River
make Lake Mead: Rio Grande, Snake River, Columbia River
both Memphis and Vicksburg: Ohio River, Missouri River, Arkansas River
past Cincinnati and Louisville: Mississippi River, Tennessee River, Missouri River
border between Washington and Oregon: Snake River, Willamette River, Yukon River
between Vermont and New York: Lake George, Lake Placid, Lake Ontario
Hurricane Katrina flood: Houston, Miami, Mobile
Titanic sailing to: Boston, Philadelphia, Baltimore
called New Amsterdam: Boston, Philadelphia, Baltimore
cheesesteak from: Pittsburgh, Baltimore, New York City
po’ boy sandwich from: Memphis, Charleston, Houston
known for hot chicken: Memphis, Atlanta, Louisville
known for burnt ends: Memphis, Austin, St. Louis
President Kennedy shot in: Houston, Los Angeles, Atlanta
Luther King Jr. killed in: Atlanta, Birmingham, Montgomery
Friends set in: Chicago, Los Angeles, Boston
Grey’s Anatomy set in: Chicago, San Francisco, Portland
The Wire set in: Philadelphia, Detroit, St. Louis
Live Music Capital: Nashville, New Orleans, Memphis`.split('\n').map(l => { const [words, names] = l.split(/: (?=[^:]+$)/); return [words, names.split(', ')]; });

// What sets a park apart, from its Learn card: "park: what it does; another". Asked as "Which national park ...?", so nothing here may name it or fit another.
const PARK_CLUES = `Yellowstone: was the first in the US; is home to Old Faithful; lies in Wyoming, Montana and Idaho
Great Smoky Mountains: gets the most visitors; lies on the line between Tennessee and North Carolina
Grand Canyon: was carved 277 miles long by the Colorado River
Yosemite: is known for granite cliffs and waterfalls in the Sierra Nevada
Zion: got the second most visitors in 2025; has red canyon walls in southwest Utah
Mammoth Cave: has the longest known cave on Earth
Everglades: covers the tip of Florida; has the largest mangroves in the Western Hemisphere
Hawaii Volcanoes: has the largest active volcano on Earth; holds both Mauna Loa and Kilauea
Acadia: is on the coast of Maine; is the busiest in the Northeast
Death Valley: has the lowest point in North America; is partly in Nevada but mostly in California
Glacier: shares a peace park with Canada; is crossed by Going-to-the-Sun Road
Rocky Mountain: is an hour or two from Denver; has Trail Ridge Road, more than 12,000 feet up
Grand Teton: is just south of Yellowstone; has peaks that rise from Jackson Hole
Olympic: has a rain forest, a beach and glaciers in Washington; is home to the Hoh Rain Forest
Arches: is right outside Moab, Utah
Bryce Canyon: is full of stone towers called hoodoos
Mesa Verde: protects homes built into cliffs; has Cliff Palace, with about 150 rooms
Sequoia: has the largest tree on Earth; has the highest peak in the lower 48
Redwood: has the tallest trees on Earth
Carlsbad Caverns: has a cave room almost 4,000 feet long; is known for bats flying out at sunset
Big Bend: is where the Rio Grande makes a turn; looks across a river at Mexico
Badlands: is known for striped ridges and fossils in South Dakota
Hot Springs: has old bathhouses in the middle of a city; is in Arkansas
Gateway Arch: is in downtown St. Louis; is the smallest
Wrangell-St. Elias: is the largest; is bigger than the state of Maryland
Cuyahoga Valley: is between Cleveland and Akron
Shenandoah: has Skyline Drive along the Blue Ridge; is about 75 miles from Washington, D.C.
Crater Lake: has the deepest lake in the country; fills a volcano that fell in on itself
Denali: has only one road and a peak 20,310 feet tall
Mount Rainier: is an active volcano southeast of Seattle; has more ice on its peak than any other in the lower 48
Joshua Tree: is where the Mojave and Colorado deserts meet; is named after a desert tree with spiky leaves
Saguaro: is on both sides of Tucson
Petrified Forest: is full of trees that turned to stone; has part of the Painted Desert
White Sands: has the largest gypsum dunes on Earth; is surrounded by a missile range
Great Sand Dunes: has the tallest dunes in North America
Black Canyon of the Gunnison: is so deep and narrow that little sun gets in; has the tallest cliff in Colorado
Canyonlands: is where the Green River meets the Colorado
Capitol Reef: has white domes that looked like a government building to settlers; follows the Waterpocket Fold for almost 100 miles
Great Basin: has some of the oldest trees on Earth; is in Nevada, near the line with Utah
Kings Canyon: is run as one with Sequoia; has the General Grant tree
Lassen Volcanic: has a peak in California that last erupted in the 1910s
Pinnacles: is a home of the California condor, south of San Francisco
Channel Islands: is off the coast near Los Angeles; is one of the few homes of the island fox
North Cascades: has more glaciers than any other outside Alaska
Theodore Roosevelt: is where a future president ran a ranch; is in North Dakota
Wind Cave: was the first one made for a cave
Guadalupe Mountains: has the highest point in Texas; was once a reef under the sea
Voyageurs: is named after French Canadian fur traders; is full of lakes on Minnesota’s border with Canada
Isle Royale: belongs to Michigan but is closer to Minnesota; closes every winter
Indiana Dunes: is on Lake Michigan; is a beach not far from Chicago
New River Gorge: has a road bridge 876 feet above the water; is in West Virginia
Congaree: is a forest that floods, near Columbia, South Carolina
Ocmulgee Mounds: has hills with flat tops, built by people about 1,100 years ago; is in Macon, Georgia
Biscayne: is about 95 percent under water; has coral reefs within sight of Miami
Dry Tortugas: has a huge fort on a tiny island
Haleakalā: is a volcano on Maui; is where people watch the sun rise above the clouds
Kenai Fjords: is by the town of Seward, Alaska; has the Harding Icefield
Katmai: had the largest eruption of the 20th century
Lake Clark: has the volcanoes Redoubt and Iliamna
Glacier Bay: is an Alaskan bay that was all ice about 250 years ago
Gates of the Arctic: is the farthest north; has no roads and no trails
Kobuk Valley: has sand dunes north of the Arctic Circle; is crossed by a great herd of caribou each year
Virgin Islands: covers more than half of St. John
American Samoa: is about 2,600 miles beyond Hawaii`;
// Parks that are easy to mix up, so the wrong answers to a clue are parks it could be about. PARK_TWINS are never offered for each other: what is asked about one is nearly true of the other.
const PARK_KIN = `Arches, Bryce Canyon, Canyonlands, Capitol Reef, Zion, Grand Canyon, Black Canyon of the Gunnison, Mesa Verde, Petrified Forest, Badlands
Badlands, Theodore Roosevelt, Wind Cave, Great Sand Dunes, Mesa Verde, Petrified Forest
Death Valley, Joshua Tree, Saguaro, White Sands, Great Sand Dunes, Great Basin, Big Bend, Guadalupe Mountains, Petrified Forest, Chiricahua
Rocky Mountain, Grand Teton, Glacier, Mount Rainier, North Cascades, Olympic, Yosemite, Yellowstone, Crater Lake
Yosemite, Sequoia, Kings Canyon, Redwood, Pinnacles, Crater Lake, Olympic, Grand Teton
Denali, Wrangell-St. Elias, Kenai Fjords, Glacier Bay, Katmai, Lake Clark, Gates of the Arctic, Kobuk Valley, Glacier, Mount Rainier, North Cascades, Olympic, Yellowstone
Carlsbad Caverns, Mammoth Cave, Wind Cave, Great Basin, Mesa Verde
Hawaii Volcanoes, Haleakalā, Lassen Volcanic, Mount Rainier, Crater Lake, Katmai, Lake Clark, Yellowstone
Virgin Islands, American Samoa, Dry Tortugas, Biscayne, Channel Islands, Isle Royale, Acadia, Haleakalā, Hawaii Volcanoes
Great Smoky Mountains, Shenandoah, Cuyahoga Valley, New River Gorge, Mammoth Cave, Congaree, Hot Springs, Acadia
Everglades, Biscayne, Dry Tortugas, Congaree, Virgin Islands, Great Smoky Mountains
Voyageurs, Isle Royale, Indiana Dunes, Cuyahoga Valley, Acadia, Glacier
Gateway Arch, Hot Springs, Indiana Dunes, Cuyahoga Valley, Mammoth Cave, Ocmulgee Mounds
Ocmulgee Mounds, Mesa Verde, Congaree, Hot Springs, Mammoth Cave`.split('\n').map(l => l.split(', '));
const PARK_TWINS = `Carlsbad Caverns, Guadalupe Mountains; Black Canyon of the Gunnison, Zion; Haleakalā, Acadia; Great Basin, Sequoia; Great Basin, Redwood; Great Basin, Kings Canyon; Great Basin, Bryce Canyon; Great Basin, Death Valley`.split('; ').map(l => l.split(', '));
// The same by what a photo shows, where that isn't what its park is known for: a forest, a beach, buildings.
const PHOTO_KIN = Object.fromEntries(`park2-haleakala: American Samoa, Congaree, Olympic, Redwood, Great Smoky Mountains
park2-acadia: Channel Islands, Isle Royale, Olympic, Redwood
park2-olympic: Acadia, Redwood, Channel Islands, Kenai Fjords
park2-yellowstone: Yosemite, Zion, Black Canyon of the Gunnison, North Cascades
park2-wrangell: Mammoth Cave, Cuyahoga Valley, New River Gorge, North Cascades
park2-guadalupe: Zion, Capitol Reef, Canyonlands, Chiricahua
park2-great-basin: Rocky Mountain, Grand Teton, Glacier, Yosemite
park2-lassen: Mount Rainier, Yellowstone, Grand Teton, Rocky Mountain, Crater Lake
park2-pinnacles: Zion, Chiricahua, Big Bend, Arches
park2-sequoia: Rocky Mountain, Zion, North Cascades, Acadia
park2-zion: Grand Canyon, Black Canyon of the Gunnison, Big Bend, Yosemite
park2-hot-springs: Gateway Arch, Cuyahoga Valley, Mammoth Cave, Indiana Dunes
park2-smokies: Rocky Mountain, Olympic, Acadia, Cuyahoga Valley
park2-everglades: Congaree, Cuyahoga Valley, Voyageurs, Indiana Dunes
park2-redwood: Great Smoky Mountains, Congaree, Acadia, Shenandoah
park2-cuyahoga: Hot Springs, Mammoth Cave, Congaree, Indiana Dunes
park2-shenandoah: Joshua Tree, Yosemite, Rocky Mountain, Olympic
park2-kings-canyon: Olympic, Great Smoky Mountains, Glacier, Rocky Mountain
park2-voyageurs: Cuyahoga Valley, Congaree, Mammoth Cave, Acadia
park2-biscayne: Virgin Islands, American Samoa, Channel Islands, Kenai Fjords
park2-katmai: Yellowstone, Death Valley, Big Bend, Great Basin
park2-dry-tortugas: Virgin Islands, American Samoa, Channel Islands, Isle Royale
park2-isle-royale: Olympic, Cuyahoga Valley, Channel Islands, Everglades
park2-ocmulgee: Mesa Verde, Mammoth Cave, Hot Springs, Cuyahoga Valley`.split('\n').map(l => l.split(': ')).map(([photo, names]) => [photo, names.split(', ')]));
// The states each interstate crosses. The first row is the ones most people know, which are all the easy round asks about.
const CROSSED = [`5 CA OR WA; 10 CA AZ NM TX LA MS AL FL; 15 CA NV AZ UT ID MT; 20 TX LA MS AL GA SC; 25 NM CO WY; 35 TX OK KS MO IA MN; 40 CA AZ NM TX OK AR TN NC; 55 LA MS TN AR MO IL; 65 AL TN KY IN;
70 UT CO KS MO IL IN OH WV PA MD; 75 FL GA TN KY OH MI; 80 CA NV UT WY NE IA IL IN OH PA NJ; 90 WA ID MT WY SD MN WI IL IN OH PA NY MA; 95 FL GA SC NC VA DC MD DE PA NJ NY CT RI MA NH ME`,
`24 IL KY TN GA; 26 TN NC SC; 29 MO IA SD ND; 44 TX OK MO; 64 MO IL IN KY WV VA; 71 KY OH; 77 SC NC VA WV OH; 79 WV PA; 81 TN VA WV MD PA NY; 84 OR ID UT PA NY CT MA; 85 AL GA SC NC VA; 89 NH VT; 91 CT MA VT; 93 MA NH VT; 94 MT ND MN WI IL IN MI`];
// Cities that drives.txt puts at the end of a drive on an interstate that itself stops short of them.
const NOT_ON = '15 Los Angeles, CA; 55 New Orleans, LA; 80 Newark, NJ; 80 Cleveland, OH; 89 Manchester, NH; 95 Boston, MA; 84 Salt Lake City, UT; 65 Chicago, IL';

// Newer area codes of the big cities, each laid over the city's first one. Only codes that take in the city itself.
const SECOND_CODES = `718 New York; 917 New York; 323 Los Angeles; 773 Chicago; 281 Houston; 832 Houston; 786 Miami; 267 Philadelphia; 469 Dallas; 972 Dallas; 720 Denver; 678 Atlanta; 725 Las Vegas;
857 Boston; 858 San Diego; 443 Baltimore; 971 Portland; 984 Raleigh; 737 Austin; 980 Charlotte; 628 San Francisco; 669 San Jose; 385 Salt Lake City; 682 Fort Worth; 629 Nashville; 771 Washington`;

function Variety({S, drives, FIFTY, once, shuffle, seeded, CITY, CLUES, AIRPORT, FAMILIAR_AIRPORTS, AREA_ALL, SKIES, skyRow, SIGHTS, PARKS, ALIKE, FIGURES, SQUADS, COLLEGES, FACT_DECKS, cardQs, BANK, alike, PEOPLE, between, EASY_SCHOOLS}) {
  const key = c => `${c.q}|${c.a}|${c.photo || ''}`, about = new Map(), lists = {}, named = id => S[id].n, cap = t => t[0].toUpperCase() + t.slice(1), bare = t => cap(t.replace(/^the /, ''));
  const gives = (text, id) => text.includes(named(id).slice(0, 7)), three = list => list.slice(0, 3), pickOf = (list, name, n = 1) => shuffle(list, seeded(name, 1)).slice(0, n);
  const far = (a, b) => Math.hypot(S[a].c[0] - S[b].c[0], S[a].c[1] - S[b].c[1]);
  // The items whose state is closest to this one come first, mixed a little so that it isn't always the same three.
  const around = (st, items, of, rand, most = 12) => {
    const to = {}, by = {}; for (const x of items) (by[of(x)] ??= []).push(x);   // by state, since sorting a thousand cities for every state is slow
    for (const id in by) to[id] = far(id, st);
    return shuffle(Object.keys(by).sort((a, b) => to[a] - to[b]).flatMap(id => by[id]).slice(0, most), rand);
  };
  // list(name, make) sets up one list. make gets add(question, answer, state, {wrong, spot, tell, from, by, photo, shape}):
  //   wrong(rand) gives three wrong answers, or is left out where any nearby state will do (not: states that would be right too).
  //   spot: [city, state] for the dot. tell: what the result adds, and with after: 1 the message after a miss too. where: the state to name after a miss, where a photo's question didn't ask for it. from: the question whose Learn card fits. by: what it is about, so that a round has one of each.
  const list = (name, make) => { lists[name] = once(() => {
    const out = [];
    make((q, a, st, {photo, shape, ...more} = {}) => {
      const c = {q, a, st: [st].flat(), pick: 1, mix: name, ...photo && {photo}, ...shape && {shape}}, k = key(c);
      if (!about.has(k)) { about.set(k, more); out.push(c); }
    });
    return out;
  }); };
  const of = c => c?.mix && lists[c.mix] ? (lists[c.mix](), about.get(key(c))) : undefined;

  /* ---------- cities ---------- */
  const clear = rows => rows.filter(([c, st], i) => !gives(c, st) && rows.findIndex(r => r[0] === c) === i), famous = clear([...CITY.biggest, ...CITY.well]);
  const had = new Set(famous.map(r => r[0])), smaller = clear([...CITY.harder, ...CITY.hard]).filter(r => !had.has(r[0]));
  const inState = ([c]) => `Which state is ${c} in?`;
  function cityList(rows, add) {
    const by = {}; for (const r of rows) (by[r[1]] ??= []).push(r);
    const others = (st, name) => rows.filter(([c, s, not]) => s !== st && c !== name && !not.includes(st));   // none that is also the name of a place in the state
    for (const r of rows) {
      const [c, st] = r, from = `${inState(r)}|${named(st)}`;
      add(`Which of these cities is in ${named(st)}?`, c, st, {wrong: rand => around(st, others(st, c), o => o[1], rand).slice(0, 3).map(o => o[0]), spot: [c, st], from, by: c});
    }
    for (const [st, mine] of Object.entries(by)) {
      if (mine.length < 3) continue;
      for (const o of around(st, others(st), o => o[1], seeded(st, 3), 9).slice(0, 4)) add(`Which of these cities is not in ${named(st)}?`, o[0], o[1],
        {wrong: rand => three(shuffle(mine, rand)).map(r => r[0]), spot: [o[0], o[1]], tell: `It is in ${named(o[1])}`, from: `${inState(o)}|${named(o[1])}`, by: o[0]});
      const mixed = shuffle(mine, seeded(st, 2));
      for (let i = 0; i + 3 <= mixed.length && i < 12; i += 3) { const [a, b, c] = mixed.slice(i, i + 3); add(`Which state are ${a[0]}, ${b[0]} and ${c[0]} in?`, named(st), st, {not: [...a[2], ...b[2], ...c[2]], by: st}); }
    }
  }
  list('cities', add => {
    cityList(famous, add);
    const capitals = new Set(Object.values(CAPITALS)), plain = CITY.biggest.filter(([c]) => !capitals.has(c) && c !== 'St. Paul');
    for (const { id } of FIFTY) if (!gives(CAPITALS[id], id)) add('Which of these cities is a state capital?', CAPITALS[id], id,
      {wrong: rand => around(id, plain, o => o[1], rand).slice(0, 3).map(o => o[0]), spot: [CAPITALS[id], id], tell: `It is the capital of ${named(id)}`, from: `What is the capital of ${named(id)}?|${CAPITALS[id]}`, by: CAPITALS[id]});
  });
  list('towns', add => cityList(smaller, add));

  /* ---------- airports and area codes ---------- */
  const ports = [...AIRPORT.well, ...AIRPORT.harder];
  for (const level of ['air', 'airs']) list(level, add => {
    const pool = level === 'air' ? ports.filter(p => AIRPORT.well.includes(p) || FAMILIAR_AIRPORTS.includes(p.code)) : ports;
    for (const p of pool) {
      if (level === 'airs' && of({mix: 'air', q: `Which state do you land in at ${p.code}?`, a: named(p.st)})) continue;
      const more = {spot: [p.city, p.home], from: `Which city’s airport is ${p.code}?|${p.city}, ${p.home}`, by: p.code};
      add(`Which state do you land in at ${p.code}?`, named(p.st), p.st, {...more, tell: `It is the airport for ${p.city}`});
      add(`Which of these airports is in ${named(p.st)}?`, p.code, p.st, {...more, tell: `It is the airport for ${p.city}`, wrong: rand => around(p.st, pool.filter(o => o.st !== p.st && o.home !== p.st), o => o.st, rand).slice(0, 3).map(o => o.code)});
    }
  });
  list('area', add => { for (const p of AREA_ALL) if (p.st !== 'DC') add(`Which state has area code ${p.code}?`, named(p.st), p.st, {spot: [p.city, p.st], tell: `It is for ${p.city}`, from: `Which city has area code ${p.code}?|${p.city}, ${p.st}`, by: p.code});
    const in_ = {}; for (const p of AREA_ALL) if (p.st !== 'DC') (in_[p.st] ??= []).push(p);
    const others = st => AREA_ALL.filter(o => o.st !== st && o.st !== 'DC');
    for (const p of AREA_ALL) if (p.st !== 'DC') add(`Which of these area codes is in ${named(p.st)}?`, p.code, p.st,
      {spot: [p.city, p.st], tell: `It is for ${p.city}`, from: `Which city has area code ${p.code}?|${p.city}, ${p.st}`, by: p.code, wrong: rand => around(p.st, others(p.st), o => o.st, rand).slice(0, 3).map(o => o.code)});
    for (const [st, mine] of Object.entries(in_)) if (mine.length > 2) for (const o of around(st, others(st), o => o.st, seeded(st, 5), 10).slice(0, 5)) add(`Which of these area codes is not in ${named(st)}?`, o.code, o.st,
      {spot: [o.city, o.st], tell: `It is for ${o.city}, ${named(o.st)}`, from: `Which city has area code ${o.code}?|${o.city}, ${o.st}`, by: o.code, wrong: rand => three(shuffle(mine, rand)).map(p => p.code)});
    for (const x of SECOND_CODES.split(';')) {
      const [, code, city] = x.trim().match(/^(\d+) (.+)$/), p = AREA_ALL.find(p => p.city === city), more = {spot: [city, p.st], from: `Which city has area code ${p.code}?|${city}, ${p.st}`, by: p.code}, known = AREA_ALL.slice(0, AREA_CODES.well.split(';').length);
      const wrong = show => rand => around(p.st, known.filter(o => o.st !== p.st), o => o.st, rand, 20).slice(0, 3).map(show);
      add(`Which city has area code ${code}?`, `${city}, ${p.st}`, p.st, {...more, wrong: wrong(o => `${o.city}, ${o.st}`)});
      add(`Besides ${p.code}, which is an area code for ${city}${{OR: ', Oregon', DC: ', DC'}[p.st] || ''}?`, code, p.st, {...more, wrong: wrong(o => o.code)});
      if (p.st !== 'DC') add(`Which state has area code ${code}?`, named(p.st), p.st, {...more, tell: `It is for ${city}`});
    }
  });

  /* ---------- interstates ---------- */
  const roads = CROSSED.map(row => row.split(';').map(x => { const [no, ...st] = x.trim().split(/\s+/); return {no, st}; })), notOn = NOT_ON.split('; ');
  const stops = drives.flatMap(d => [d.from, d.to].map(at => ({no: d.road.slice(2), at, st: at.slice(-2)}))).filter(x => x.no && !notOn.includes(`${x.no} ${x.at}`)), ends = [...new Map(stops.map(x => [x.at, x])).values()];
  ['road', 'roads'].forEach((level, i) => list(level, add => {
    const every = roads.flat();
    for (const {no, st} of roads[i]) {
      const on = st.filter(x => x !== 'DC'), off = FIFTY.filter(s => !st.includes(s.id) && !['AK', 'HI'].includes(s.id)).map(s => s.id), near = off.map(id => ({id, d: Math.min(...on.map(x => far(x, id)))})).sort((a, b) => a.d - b.d).map(x => x.id);
      const it = cardQs('numbers')[+no % 2 ? 0 : 1], from = `${it.q}|${it.a}`;
      for (const x of new Map(stops.filter(x => x.no === no).map(x => [x.at, x])).values()) if (st.includes(x.st)) add(`Which of these cities is on I-${no}?`, x.at, x.st,
        {spot: [x.at.slice(0, -4), x.st], from, by: `${no} city`, wrong: rand => around(x.st, ends.filter(o => !st.includes(o.st)), o => o.st, rand, 10).slice(0, 3).map(o => o.at)});
      for (const id of on) {
        add(`Which of these states does I-${no} cross?`, named(id), id, {from, by: `${no} state`, wrong: rand => three(shuffle(near.slice(0, 12), rand)).map(named)});
        add(`Which of these interstates crosses ${named(id)}?`, `I-${no}`, id, {from, by: id, wrong: rand => three(shuffle((i ? every : roads[0]).filter(r => !r.st.includes(id)), rand)).map(r => `I-${r.no}`)});
      }
      if (on.length > 2) for (const id of near.slice(0, 4)) add(`Which of these states does I-${no} not cross?`, named(id), id, {from, by: `${no} not`, wrong: rand => three(shuffle(on, rand)).map(named)});
    }
  }));

  /* ---------- photos ---------- */
  const NICKS = MORE.flatMap(b => b.called || []), LEAGUES = ['NFL', 'NBA', 'MLB', 'NHL'];
  const squad = ([st, place, names]) => ({st, place, names: names.split('/')});
  // Teams elsewhere, for wrong answers. Seattle's are from Washington too, so they never stand against those of Washington, D.C.
  const away = (o, t) => o.st !== t.st && ![o.st, t.st].every(st => ['WA', 'DC'].includes(st));
  // Two more questions about a photo, by way of its state: the capital, and another city there. Both are for when the photo itself is known.
  const townsOf = id => [...new Set(Object.values(CITY).flat().filter(r => r[1] === id && r[0] !== CAPITALS[id] && !(id === 'MN' && r[0] === 'St. Paul')).map(r => r[0]))];
  const mate = (id, city, photo) => pickOf(famous.filter(r => r[1] === id && r[0] !== city), photo)[0], elsewhere = (id, city) => rand => around(id, famous.filter(r => r[1] !== id && r[0] !== city && !r[2].includes(id)), r => r[1], rand, 16).slice(0, 3).map(r => r[0]);
  list('sky', add => {
    for (const c of SKIES) {
      const row = skyRow(c.photo), [, city, st] = row, more = {photo: c.photo, spot: [city, st], from: `${c.q}|${c.a}`, by: c.a};
      if (!gives(city, st)) add('Which state is this skyline in?', named(st), st, more);
      const nick = NICKS.find(n => n[1].startsWith(city) && n[2] === st);
      if (nick) add('What is this city’s nickname?', bare(nick[0]), st, {...more, wrong: rand => three(shuffle(NICKS.filter(n => n[1] !== nick[1]), rand)).map(n => bare(n[0]))});
      for (const l of LEAGUES) for (const t of TEAMS[l].map(squad)) if (t.place === city && t.st === st)
        add(`Which ${l} team plays in this city?`, t.names[0], st, {...more, wrong: rand => three(shuffle(TEAMS[l].map(squad).filter(o => o.place !== city && !(city === 'New York' && o.place === 'Brooklyn')), rand)).map(o => o.names[0]), tell: city});
      const code = AREA_ALL.find(p => p.city === city && p.st === st), road = pickOf(stops.filter(x => x.at === `${city}, ${st}`), c.photo)[0], other = mate(st, city, c.photo);
      if (code) add('What is this city’s area code?', code.code, st, {...more, tell: city, wrong: rand => around(st, AREA_ALL.filter(o => o.st !== st), o => o.st, rand, 24).slice(0, 3).map(o => o.code)});
      if (road) add('Which interstate goes to this city?', `I-${road.no}`, st, {...more, tell: city, wrong: rand => three([...new Set(shuffle(roads.flat().filter(r => r.no !== road.no && !r.st.includes(st)), rand).map(r => `I-${r.no}`))])});
      if (other) add('Which of these is in the same state as this city?', other[0], st, {...more, where: named(st), wrong: elsewhere(st, city)});
      const port = AIRPORT.well.find(p => p.city === city && p.home === st);
      if (port && AIRPORT.well.filter(p => p.city === city).length === 1) add('What is this city’s airport code?', port.code, st, {...more, tell: city, wrong: rand => three(shuffle(AIRPORT.well.filter(p => p.city !== city && !port.near.includes(p.city)), rand)).map(p => p.code)});
    }
  });
  const kinds = {}, kindOf = name => kinds[name] ??= SIGHT_KINDS.findIndex(k => k.test(name)), wild = name => kindOf(name) < WILD && kindOf(name) > 0, sights = [...Object.entries(SIGHT_NAMES), ...['Barnegat Lighthouse', 'Portland Head Light', 'Bodie Island Lighthouse'].map(n => ['', n])];   // the last ones are only wrong answers
  list('sight', add => {
    for (const c of SIGHTS) {
      const id = c.st[0], more = {photo: c.photo, from: `${c.q}|${c.a}`, by: id, where: named(id)}, towns = townsOf(id), other = mate(id, '', c.photo);
      if (towns.length > 2) add('What is the capital of the state this is in?', CAPITALS[id], id, {...more, spot: [CAPITALS[id], id], wrong: () => three(towns)});
      if (other) add('Which of these cities is in the same state as this?', other[0], id, {...more, spot: [other[0], id], wrong: elsewhere(id, '')});
      const name = SIGHT_NAMES[c.photo]; if (!name) continue;
      add('What is this?', name, c.st[0], {photo: c.photo, from: `${c.q}|${c.a}`, by: c.st[0], wrong: rand => { const others = sights.filter(([, n]) => n.split('’')[0] !== name.split('’')[0]), like = others.filter(([, n]) => kindOf(n) === kindOf(name)); return three([...new Set([like, others.filter(([, n]) => wild(n) === wild(name)), others].flatMap(list => shuffle(list, rand)).map(x => x[1]))]); }});
    }
  });
  // Capitol buildings: the city one stands in, and more facts for Capitol facts.
  list('hall', add => {
    for (const {photo, part: id} of DECKS.statehouses.cards) if (!gives(CAPITALS[id], id)) add('Which city is this capitol in?', CAPITALS[id], id,
      {photo, by: id, from: `Which state’s capitol is this?|${named(id)}`, spot: [CAPITALS[id], id], where: named(id), wrong: rand => around(id, FIFTY.filter(s => s.id !== id), s => s.id, rand, 12).slice(0, 3).map(s => CAPITALS[s.id])});
    for (const {photo, part: id} of DECKS.statehouses.cards) for (const o of pickOf(famous.filter(r => r[1] === id && r[0] !== CAPITALS[id]), photo, 2)) add('Which of these cities is in the same state as this capitol?', o[0], id,
      {photo, by: id, from: `Which state’s capitol is this?|${named(id)}`, spot: [o[0], id], where: named(id), wrong: elsewhere(id, '')});
  });
  // Four capitols side by side. The wrong ones are the closest in height or age that are still clearly smaller, newer or older.
  list('halls', add => {
    const rows = FIFTY.map(s => ({id: s.id, tall: +CAPITOLS[s.id][0], year: +CAPITOLS[s.id][1]}));
    const ask = (q, of, by, tell) => { for (const x of rows.filter(of)) { const less = rows.filter(o => of(o) && by(x, o) > 0).sort((a, b) => by(x, a) - by(x, b)).slice(0, 8).map(o => named(o.id));
      if (less.length > 2) add(q, named(x.id), x.id, {by: x.id, tell: tell(x), after: 1, from: `Which state’s capitol is this?|${named(x.id)}`, wrong: rand => three(shuffle(less, rand))}); } };
    ask('Which of these states has the tallest capitol?', x => x.tall, (x, o) => x.tall - o.tall * 1.25, x => `It is ${x.tall} feet tall`);
    ask('Which of these states has the oldest capitol?', x => x.year, (x, o) => o.year - x.year - 24, x => `It was finished in ${x.year}`);
    ask('Which of these states has the newest capitol?', x => x.year, (x, o) => x.year - o.year - 24, x => `It was finished in ${x.year}`);
  });
  list('dome', add => {
    for (const row of CAPITOL_CLUES.split('\n')) { const id = row.slice(0, 2); for (const q of row.slice(4).match(/[^?]+\?/g)) add(q.trim(), named(id), id, {by: id, from: `Which state’s capitol is this?|${named(id)}`}); }
  });
  // The same facts, and those of the Learn cards, with the capital to name instead of the state.
  list('seat', add => {
    const facts = [...CAPITOL_CLUES.split('\n').flatMap(row => row.slice(4).match(/[^?]+\?/g).map(q => [row.slice(0, 2), q.trim()])), ...DECKS.statehouses.cards.map(c => [c.part, c.ask[0]])];
    for (const [id, q] of facts) if (/^(In which|Which) state’s capitol /.test(q)) add(q.replace('state’s capitol', 'city’s state capitol'), CAPITALS[id], id,
      {by: id, from: `Which state’s capitol is this?|${named(id)}`, spot: [CAPITALS[id], id], where: named(id), wrong: rand => around(id, FIFTY.filter(s => s.id !== id), s => s.id, rand, 12).slice(0, 3).map(s => CAPITALS[s.id])});
  });
  list('park', add => {
    for (const p of PARKS) for (const st of p.st.slice(0, 1)) if (!p.st.some(x => gives(p.name, x))) add(`Which of these national parks is in ${named(st)}?`, p.name, p.st,
      {by: p.name, from: `Which national park is this?|${p.name}`, wrong: rand => around(st, PARKS.filter(o => o.st.length && !o.st.includes(st) && !gives(o.name, o.st[0])), o => o.st[0], rand, 16).slice(0, 3).map(o => o.name)});
    const card = p => `Which national park is this?|${p.name}`, three_ = p => rand => parksLike(p, rand);
    for (const row of PARK_CLUES.split('\n')) {
      const p = PARKS.find(p => p.name === row.split(': ')[0]); if (!p) continue;
      for (const clue of row.slice(p.name.length + 2).split('; ')) add(`Which national park ${clue}?`, p.name, p.st, {by: p.name, from: card(p), wrong: three_(p)});
    }
    const count = {}; for (const p of PARKS) for (const st of p.st) (count[st] ??= []).push(p);
    for (const p of PARKS) if (p.st.length) {
      const most = Object.keys(count).filter(st => count[st].length > 2 && !p.st.includes(st)).sort((a, b) => far(a, p.st[0]) - far(b, p.st[0]))[0], plain = count[most].filter(o => !gives(o.name, most));
      if (plain.length > 2 && !p.st.some(x => gives(p.name, x))) add(`Which of these national parks is not in ${named(most)}?`, p.name, p.st, {by: p.name, tell: p.st.length === 1 ? `It is in ${named(p.st[0])}` : '', from: card(p), wrong: rand => three(shuffle(plain, rand)).map(o => o.name)});
    }
    // What the Learn cards ask about a park by its name.
    for (const c of cardQs('parks')) if (/^(What|Which( president has a)? national park)/.test(c.q) && PARKS.some(p => p.name === c.a)) {
      const p = PARKS.find(p => p.name === c.a), beside = /largest .* in /.test(c.q) ? PARKS.filter(o => o !== p && o.st.includes(c.st[0])) : [];   // the largest in Utah: the others are Utah's too
      add(c.q, c.a, c.st, {by: c.a, wrong: beside.length > 2 ? rand => three(shuffle(beside, rand)).map(o => o.name) : three_(p)});
    }
    // Two parks and their state: each park with the next one in the same state.
    for (const [st, all] of Object.entries(count)) {
      const mine = shuffle(all.filter(p => p.st.length === 1 && !gives(p.name, st)), seeded(st, 4));
      if (mine.length > 1) mine.slice(0, mine.length === 2 ? 1 : undefined).forEach((p, i) => { const q = mine[(i + 1) % mine.length]; add(`Which state are ${p.name} and ${q.name} national parks in?`, named(st), st, {by: p.name, from: card(p)}); });
    }
    // Parks and the well-known cities near them, in straight lines. The wrong ones are at least half as far again, and a hundred miles more.
    const towns = PEOPLE.well.filter(c => !['AK', 'HI'].includes(c.st) && PEOPLE.well.every(o => o === c || o.city !== c.city)), lot = PARKS.filter(p => p.st.length && !['AK', 'HI'].includes(p.st[0]) && SPOTS[p.pin]);
    // Without populations.txt there are no cities to ask about.
    if (!towns.length) return;
    const called = c => c.city === 'Washington' ? 'Washington, D.C.' : /^(Cambridge|Columbia|Columbus|Kansas City|Lexington|Manchester|Salem)$/.test(c.city) ? `${c.city}, ${c.st}` : c.city;
    const near = (from, list, miles, show) => { const [first, ...rest] = list.map(x => ({x, d: miles(from, x)})).sort((a, b) => a.d - b.d); return {first, wrong: rest.filter(o => o.d > first.d * 1.5 && o.d > first.d + 100).slice(0, 10).map(o => show(o.x))}; };
    const toCity = (p, c) => between(SPOTS[p.pin], c), about = d => `about ${Math.round(d / 10) * 10 || 10} miles`, asked = {};
    // Miles are from the middle of a park. Saguaro has two halves, with Tucson between them.
    const away_ = (p, c, d) => p.name === 'Saguaro' && c.city === 'Tucson' ? 'The park lies on both sides of Tucson' : `It is ${about(d)} away`;
    for (const p of lot) {
      const {first: {x: c, d}, wrong} = near(p, towns, toCity, called);
      if (d > 20 && wrong.length > 2) add(`Which of these cities is closest to ${p.name} National Park?`, called(c), c.st, {by: p.name, from: card(p), spot: [c.city, c.st], tell: away_(p, c, d), after: 1, wrong: rand => three(shuffle(wrong, rand))});
    }
    for (const c of towns) {
      const {first: {x: p, d}, wrong} = near(c, lot, (c, p) => toCity(p, c), o => o.name);
      if (d > 20 && d < 300 && wrong.length > 2 && c.city !== 'Indianapolis' && (asked[p.name] = (asked[p.name] || 0) + 1) < 5) add(`Which of these national parks is closest to ${called(c)}?`, p.name, p.st, {by: p.name, from: card(p), tell: away_(p, c, d), after: 1, wrong: rand => three(shuffle(wrong, rand))});
    }
  });

  /* ---------- states ---------- */
  // Find it on the map, by something other than its name. No choices here: the answer is a tap.
  // National parks in one state, and teams known by their name alone. The Giants and the Jets are New York's but play in New Jersey.
  const onePark = once(() => PARKS.filter(p => p.st.length === 1 && !gives(p.name, p.st[0])));
  const homeTeams = once(() => {
    const names = Object.values(TEAMS).flat().flatMap(r => r[2].split('/'));
    return LEAGUES.flatMap(l => TEAMS[l].map(squad).flatMap(t => t.names.map(name => ({...t, l, name})))).filter(t => t.st !== 'DC' && !['Giants', 'Jets'].includes(t.name) && !gives(t.name, t.st) && names.filter(n => n === t.name).length === 1);
  });
  const finds = once(() => {
    const out = [], add = (q, id) => out.push({q, a: named(id), st: [id], tap: 1});
    for (const {id} of FIFTY) { add(`Find ${NICKNAMES[id]}`, id); if (!gives(CAPITALS[id], id)) add(`Find the state whose capital is ${CAPITALS[id]}`, id); }
    for (const r of famous) if (!Object.values(CAPITALS).includes(r[0])) add(`Find the state that ${r[0]} is in`, r[1]);
    for (const c of BANK.edge) if (!out.some(o => o.q === c.q)) add(c.q.replace('Which state', 'Find the state that').replace('?', ''), c.st[0]);
    for (const [id, x] of sightsIn()) add(`Find the state that is home to ${x}`, id);
    for (const p of onePark()) if (!out.some(o => o.q.includes(p.name))) add(`Find the state that is home to ${p.name} National Park`, p.st[0]);
    for (const t of homeTeams()) add(`Find the state that is home to the ${t.name} (${t.l})`, t.st);
    for (const p of AREA_ALL) if (famous.some(r => r[0] === p.city && r[1] === p.st)) add(`Find the state with area code ${p.code}`, p.st);
    return out;
  });
  const cityHere = 'Which of these cities is in this state?';
  const TWIN = {CO: 'WY', WY: 'CO'};   // these look alike, so nothing in one is a wrong answer about the other
  list('shape', add => {
    const used = new Set(), asked = new Set();   // asked: neighbors, each the answer once, since a question is known by its words and answer
    for (const {id} of FIFTY) {
      const more = {shape: 1, tell: named(id), by: id}, mine = famous.filter(r => r[1] === id && r[0] !== CAPITALS[id]);
      const cities = townsOf(id);
      if (cities.length > 2) add('What is the capital of this state?', CAPITALS[id], id, {...more, spot: [CAPITALS[id], id], from: `What is the capital of ${named(id)}?|${CAPITALS[id]}`, wrong: () => three(cities)});
      add('What is this state’s nickname?', bare(NICKNAMES[id]), id, {...more, wrong: rand => three(shuffle(FIFTY.filter(s => s.id !== id && s.id !== 'WV'), rand)).map(s => bare(NICKNAMES[s.id]))});
      for (const r of pickOf(mine.filter(r => !used.has(r[0])), id, 3)) { used.add(r[0]); add(cityHere, r[0], id, {...more, spot: r.slice(0, 2), from: `${inState(r)}|${named(id)}`,
        wrong: rand => around(id, famous.filter(([c, s, not]) => s !== id && s !== TWIN[id] && !not.includes(id) && c !== r[0]), o => o[1], rand).slice(0, 3).map(o => o[0])}); }
      const top = CITY.biggest.find(r => r[1] === id), others = [...new Set(Object.values(CITY).flat().filter(r => r[1] === id && r[0] !== top?.[0] && !(id === 'NY' && r[0] === 'New York')).map(r => r[0]))];
      if (top && !gives(top[0], id) && others.length > 2) add('What is the biggest city in this state?', top[0], id, {...more, spot: [top[0], id], from: `What is the biggest city in ${named(id)}?|${top[0]}`, wrong: rand => three(shuffle(others.slice(0, 5), rand))});   // the best known others
      for (const sight of pickOf(sightsIn().filter(([st, x]) => st === id && !TOWNS_TOO.test(x)), id, 3)) add('Which of these is in this state?', cap(sight[1]), id, {...more, from: `Which state is home to ${sight[1]}?|${named(id)}`,
        wrong: rand => around(id, sightsIn().filter(([st, x]) => ![id, TWIN[id]].includes(st) && !TOWNS_TOO.test(x) && !x.includes(named(id))), o => o[0], rand).slice(0, 3).map(o => cap(o[1]))});
      const {beside, apart} = sides(id), next = pickOf(beside.filter(x => !asked.has(x) && !gives(named(x), id) && !gives(named(id), x)), id)[0];
      const not = o => o !== id && o !== TWIN[id];
      for (const p of pickOf(onePark().filter(p => p.st[0] === id), id, 2)) add('Which national park is in this state?', p.name, id, {...more, from: `Which national park is this?|${p.name}`,
        wrong: rand => around(id, onePark().filter(o => not(o.st[0])), o => o.st[0], rand).slice(0, 3).map(o => o.name)});
      for (const t of pickOf(homeTeams().filter(t => t.st === id), id, 2)) add(`Which ${t.l} team is from this state?`, t.name, id, {...more, wrong: rand => three(shuffle(homeTeams().filter(o => o.l === t.l && not(o.st)), rand)).map(o => o.name)});
      for (const p of pickOf(AREA_ALL.filter(p => p.st === id), id)) add('Which area code is in this state?', p.code, id, {...more, tell: `${p.city}, ${named(id)}`, wrong: rand => around(id, AREA_ALL.filter(o => o.st !== 'DC' && not(o.st)), o => o.st, rand, 24).slice(0, 3).map(o => o.code)});
      if (next) asked.add(next), add('Which of these states borders this one?', named(next), id, {...more, wrong: rand => three(shuffle(apart.filter(x => !TWIN[id] || !S[TWIN[id]].nb.includes(x)).slice(0, 7), rand)).map(named)});
    }
  });

  // Three other parks to go with this one: kin of them easy to mix it up with, if there are that many, and then any. None shares a state with it.
  function parksLike(p, rand, kin = 3, not = [], names = PARK_KIN.filter(k => k.includes(p.name)).flat()) {
    const twins = PARK_TWINS.filter(t => t.includes(p.name)).flat(), all = shuffle(PARKS.filter(o => o !== p && !o.st.some(x => p.st.includes(x)) && !twins.includes(o.name) && !not.includes(o.name)), rand);
    const like = all.filter(o => names.includes(o.name)).slice(0, kin);
    return three([...like, ...all.filter(o => !like.includes(o) && (kin > 2 || !names.includes(o.name))), ...all.filter(o => !like.includes(o))]).map(o => o.name);
  }
  // Skylines: two cities of about the same size and not too far away, and one from anywhere. Neighbors such as Dallas and Fort Worth are never offered for each other, since a photo can show both.
  const cities = once(() => {
    const people = new Map(FIGURES.populations.map(([, row]) => { const [place, now] = row.split(' | '); return [place, +now]; }));
    return [...new Map(SKIES.map(c => { const [key, city, st, x, y] = skyRow(c.photo); return [key, {key, name: c.a, city, st, x, y, people: people.get(`${city}, ${st}`) || 6e4}]; })).values()];
  });
  function citiesLike(photo, rand) {
    const me = cities().find(o => o.key === skyRow(photo)[0]), west = ['AK', 'HI', 'CA', 'OR', 'WA'], off = o => ['AK', 'HI'].includes(o.st), known = FAMOUS.includes(me.key);
    const miles = o => !off(o) && !off(me) ? Math.hypot(o.x - me.x, o.y - me.y) : west.includes(o.st) && west.includes(me.st) ? 100 : 600;   // Alaska and Hawaii sit out of place on the map
    const all = shuffle(cities().filter(o => o.city !== me.city && miles(o) > 20 && (!known || FAMOUS.includes(o.key))), rand), score = new Map(all.map(o => [o, miles(o) / 250 + Math.abs(Math.log(o.people / me.people)) * .7]));
    const like = shuffle([...all].sort((a, b) => score.get(a) - score.get(b)).slice(0, 7), rand).slice(0, 2);
    return [...like, all.find(o => !like.includes(o))].map(o => o.name);
  }
  // Better wrong answers in practice, which bank.js asks for first. Nothing where the usual ones do well.
  function closer(c, rand) {
    if (c.photo && c.q === 'Which city is this?') return citiesLike(c.photo, rand);
    if (c.photo && c.q === 'Which national park is this?') return parksLike(PARKS.find(p => p.name === c.a), rand, 2, ALIKE.find(a => a.includes(c.a)), PHOTO_KIN[c.photo]);
    return CLOSER.find(([words]) => c.q.includes(words))?.[1].filter(x => x !== c.a);
  }

  /* ---------- trivia ---------- */
  const NOT_ONE = /Okefenokee|Chimney Rock|Roswell/;   // these could be taken for a place in another state too
  const sightsIn = once(() => [LANDMARKS, ...MORE.map(b => b.land || {})].flatMap(b => Object.entries(b)).flatMap(([id, names]) => names.map(x => [id, x])).filter(([id, x]) => !gives(x, id) && !NOT_ONE.test(x) && !DULL.test(x)));
  // The same fact from the other end: the state is given and the thing is asked.
  list('turned', add => {
    const all = sightsIn(), apt = all.filter(([, x]) => !TOWNS_TOO.test(x));
    for (const [id, x] of all) add(`Which of these is in ${named(id)}?`, cap(x), id, {from: `Which state is home to ${x}?|${named(id)}`, by: x, wrong: rand => {
      const fit = shuffle(apt.filter(([o, y]) => o !== id && !y.includes(named(id))), rand), near = around(id, fit, o => o[0], rand, 16).slice(0, 2);   // two from states close by and one from anywhere
      return three([...near, ...fit.filter(o => !near.includes(o))]).map(o => cap(o[1]));
    }});
    const HOW = {start: 'started', based: 'is based', invented: 'was invented'}, makers = MORE.flatMap(b => b.makers || []).filter(([x]) => !DULL.test(x));
    for (const [x, how, , st] of makers) add(`Which of these ${HOW[how]} in ${named(st)}?`, cap(x), st, {by: x, from: makerQ(x), wrong: rand => three(shuffle(makers.filter(o => o[1] === how && o[3] !== st), rand)).map(o => cap(o[0]))});
    const most = MORE.flatMap(b => b.most || []).filter(([, x]) => !DULL.test(x + '?'));
    for (const verb of ['grow', 'make']) { const rows = most.filter(([does]) => does === verb + 's'); if (rows.length > 3) for (const [, x, st] of rows) add(`What does ${named(st)} ${verb} more of than any other state?`, cap(x), st,
      {by: x, from: `Which state ${verb}s the most ${x}?|${named(st)}`, wrong: rand => three(shuffle(rows.filter(o => o[2] !== st), rand)).map(o => cap(o[1]))}); }
  });
  const makerQ = x => { const c = BANK.food.find(c => /^Which (state|city) (did|was|is) /.test(c.q) && c.q.includes(` ${x} `)); return c && `${c.q}|${c.a}`; };
  list('nick', add => {
    for (const {id} of FIFTY) add(`What is the nickname of ${named(id)}?`, bare(NICKNAMES[id]), id, {by: id, wrong: rand => three(shuffle(FIFTY.filter(s => s.id !== id && s.id !== 'WV'), rand)).map(s => bare(NICKNAMES[s.id]))});
    for (const [x, city, st] of NICKS) if (!DULL.test(x)) add(`What is the nickname of ${city}?`, bare(x), st, {by: city, spot: [city, st], from: `Which city is ${x}?|${city}`, wrong: rand => three(shuffle(NICKS.filter(n => n[1] !== city), rand)).map(n => bare(n[0]))});
  });
  // The clues of Mystery state, one at a time. The third and fourth of a level say what other questions already ask, so they are left out.
  list('clue', add => { for (const [id, levels] of Object.entries(CLUES)) for (const text of Object.values(levels).flatMap(list => list.slice(0, 2))) add(`Which state is this? ${text}`, named(id), id, {by: text}); });
  // The questions of the Learn cards, with choices.
  const LURED = CARD_LURES.split('\n').map(l => { const [words, names] = l.split(/: (?=[^:]+$)/); return [words, names.split(/, (?!D\.C\.)/)]; });
  list('card', add => {
    const old = new Set(Object.values(BANK).flat().map(c => c.q));
    for (const k of FACT_DECKS) if (!['parks', 'capitals', 'codes'].includes(k)) for (const c of cardQs(k)) {
      if (old.has(c.q) || DULL.test(c.q)) continue;
      if (c.st.length === 1 && c.a === named(c.st[0])) add(c.q, c.a, c.st, {by: c.a});
      else { const l = LURED.find(([words]) => c.q.includes(words)); if (l) add(c.q, c.a, c.st, {by: c.a, wrong: () => l[1]}); }
    }
  });
  // Four states side by side, from the figures in states.txt. The right one leads by a clear margin and the others are the ones closest behind it.
  const rowsOf = once(() => FIGURES.states.map(([, row]) => { const [name, , , price, , area, land, people, high, joined, parks] = row.split(' | ').map((x, i) => i ? +x : x); return {id: FIFTY.find(s => s.n === name)?.id, name, price, area, land, people, high, joined, parks}; }).filter(s => s.id));
  const n = x => x.toLocaleString('en-US'), ratio = r => (a, b) => Math.max(a, b) / Math.min(a, b) >= r, apart = d => (a, b) => Math.abs(a - b) >= d;
  const FIGURE = [
    ['has the most people', s => s.people, 1, ratio(1.25), s => `${n(s.people)} people`], ['has the fewest people', s => s.people, -1, ratio(1.25), s => `${n(s.people)} people`],
    ['has the most land', s => s.land, 1, ratio(1.2), s => `${n(s.land)} square miles`], ['has the least land', s => s.land, -1, ratio(1.2), s => `${n(s.land)} square miles`],
    ['has the highest point', s => s.high, 1, ratio(1.15), s => `Its highest point is ${n(s.high)} feet`],
    ['joined the US first', s => s.joined, -1, apart(8), s => `It joined in ${s.joined}`], ['joined the US last', s => s.joined, 1, apart(8), s => `It joined in ${s.joined}`],
    ['has the most national parks', s => s.parks, 1, apart(1), s => s.parks === 1 ? 'It has one' : `It has ${s.parks}`],
    ['has the most people per square mile', s => s.people / s.land, 1, ratio(1.3), s => `${n(Math.round(s.people / s.land))} per square mile`],
    ['is the most expensive to live in', s => s.price, 1, apart(3), s => `Prices are ${Math.abs(s.price - 100).toFixed(1)}% ${s.price < 100 ? 'below' : 'above'} average`],
    ['is the cheapest to live in', s => s.price, -1, apart(3), s => `Prices are ${Math.abs(s.price - 100).toFixed(1)}% ${s.price < 100 ? 'below' : 'above'} average`]
  ];
  list('figure', add => {
    for (const [what, value, way, clearly, tell] of FIGURE) for (const s of rowsOf()) {
      const behind = rowsOf().filter(o => way * (value(s) - value(o)) > 0 && clearly(value(s), value(o)) && !(o.name.includes(s.name) || s.name.includes(o.name))).sort((a, b) => way * (value(b) - value(a)));
      if (behind.length > 2) add(`Which of these states ${what}?`, s.name, s.id, {by: s.id, tell: tell(s), wrong: rand => three(shuffle(behind.slice(0, 8), rand)).map(o => o.name)});
    }
  });
  // States that touch only at a corner or across water are neither neighbors here nor wrong answers.
  const UNCLEAR = ['AZ CO', 'NM UT', 'IL MI', 'MI MN', 'NY RI', 'DE NJ'], unclear = (a, b) => UNCLEAR.includes([a, b].sort().join(' '));
  const sides = id => ({beside: S[id].nb.filter(x => x !== 'DC' && !unclear(id, x)),
    apart: FIFTY.map(o => o.id).filter(o => o !== id && !S[id].nb.includes(o) && !unclear(id, o) && !['AK', 'HI'].includes(o)).sort((a, b) => far(a, id) - far(b, id))});
  list('border', add => {
    for (const s of FIFTY) {
      const {beside, apart} = sides(s.id);
      const fits = (a, b) => !gives(named(a), b) && !gives(named(b), a);
      for (const id of beside) if (fits(id, s.id)) add(`Which of these states borders ${s.n}?`, named(id), id, {by: s.id, wrong: rand => three(shuffle(apart.slice(0, 7), rand)).map(named)});
      if (beside.length > 2) for (const id of apart.slice(0, 3)) add(`Which of these states does not border ${s.n}?`, named(id), id, {by: s.id, wrong: rand => three(shuffle(beside, rand)).map(named)});
    }
  });

  /* ---------- sports ---------- */
  // Names that hold their state's, cut short. told marks a question that one gives away: kept for friend links, left out of rounds.
  const TELLING = /^(Penn State|UC |UCLA|UNLV)/;
  for (const level of ['school', 'schools']) list(level, add => {
    for (const c of COLLEGES) {
      const me = SQUADS().get(c.q), school = q => bare(q.slice(22, -1)), name = me.names[0].replace(/^The /, '');
      const easy = me.pool.length < COLLEGES.length; if (easy !== (level === 'school')) continue;
      const others = () => me.pool.filter(o => { const s = SQUADS().get(o.q); return o !== c && !s.names.some(x => me.right.some(y => alike(x, y))); });
      add(`Which of these schools’ teams are the ${name}?`, school(c.q), me.st, {by: c.q, wrong: rand => around(me.st, others(), o => o.st[0], rand, 14).slice(0, 3).map(o => school(o.q))});
      if (easy && !FIFTY.some(s => c.q.includes(s.n)) && !/UCLA|Miami/.test(c.q)) add(`Which state is ${c.q.slice(22, -1)} in?`, named(me.st), me.st, {by: c.q, told: TELLING.test(school(c.q))});
    }
    if (level === 'schools') return;
    // The well-known schools by state, by a team name that no one else has, and by one that several share.
    const school = c => c.q.slice(22, -1), all = EASY_SCHOOLS, at = c => SQUADS().get(c.q).st, name = c => SQUADS().get(c.q).names[0].replace(/^The /, '');
    const quiet = c => !FIFTY.some(s => school(c).includes(s.n)) && !/Miami/.test(school(c)) && !TELLING.test(school(c)), pro = Object.values(TEAMS).flat().flatMap(r => r[2].split('/')), by = {};
    for (const c of all) if (SQUADS().get(c.q).names.length === 1) (by[name(c)] ??= []).push(c);
    for (const c of all) {
      const st = at(c); if (st === 'DC') continue;
      if (quiet(c)) add(`Which of these schools is in ${named(st)}?`, bare(school(c)), st, {by: c.q, from: `${c.q}|${c.a}`, wrong: rand => around(st, all.filter(o => at(o) !== st && quiet(o)), at, rand, 14).slice(0, 3).map(o => bare(school(o)))});
      if (!FIFTY.some(s => name(c).includes(s.n)) && !pro.some(n => alike(n, name(c))) && !COLLEGES.some(o => o !== c && SQUADS().get(o.q).names.some(n => alike(n, name(c))))) add(`Which state do the ${name(c)} (college) play in?`, named(st), st, {by: c.q, from: `${c.q}|${c.a}`, tell: `They are from ${school(c)}`});
    }
    for (const [team, group] of Object.entries(by)) if (group.length > 1) {
      const mine = shuffle(group, seeded(team, 1)), others = Object.keys(by).filter(n => by[n].length > 1 && !alike(n, team));
      mine.forEach((c, i) => { const o = mine[(i + 1) % mine.length]; if (i && mine.length === 2) return;
        add(`Which team name do ${school(c)} and ${school(o)} share?`, team, [at(c), at(o)], {by: c.q, from: `${c.q}|${c.a}`, wrong: rand => three(shuffle(others, rand))}); });
      if (mine.length > 2) for (const o of around(at(mine[0]), all.filter(o => !SQUADS().get(o.q).names.some(n => alike(n, team))), at, seeded(team, 2), 16).slice(0, 5)) add(`Three of these schools’ teams are the ${team}. Which one isn’t?`, bare(school(o)), at(o),
        {by: o.q, from: `${o.q}|${o.a}`, tell: `Its teams are the ${name(o)}`, wrong: rand => three(shuffle(mine, rand)).map(c => bare(school(c)))});
    }
  });
  list('team', add => {
    const all = LEAGUES.flatMap(l => TEAMS[l].map(squad).flatMap(t => t.names.map(name => ({...t, l, name})))), everywhere = Object.values(TEAMS).flat().flatMap(r => r[2].split('/')),
      alone = new Set(everywhere.filter((n, i) => everywhere.indexOf(n) === i && everywhere.lastIndexOf(n) === i)), lone = all.filter(o => alone.has(o.name));   // names only one team has
    for (const t of all) {
      const who = `the ${t.name} (${t.l})`, by = t.name, from = BANK.team.find(c => c.q.includes(`${t.place} ${t.l} team`)), more = {by, from: from && `${from.q}|${from.a}`};
      if (alone.has(t.name)) add(`Which league do the ${t.name} play in?`, t.l, t.st, {...more, wrong: () => LEAGUES.filter(l => l !== t.l)});
      const one = alone.has(t.name);
      if (one) add(`Which of these is an ${t.l} team?`.replace('an MLB', 'a Major League Baseball'), t.name, t.st, {...more, wrong: rand => three(shuffle(lone.filter(o => o.l !== t.l), rand)).map(o => o.name)});
      if (/area|former/.test(t.place) || t.name.includes(t.place)) continue;
      if (one) add(`Which of these teams is from ${t.place}?`, t.name, t.st, {...more, wrong: rand => three(shuffle(lone.filter(o => away(o, t) && !/area|former/.test(o.place)), rand)).map(o => o.name)});
      add(`Where are ${who} from?`, t.place, t.st, {...more, wrong: rand => three(shuffle(all.filter(o => o.l === t.l && o.place !== t.place && away(o, t) && !/area|former/.test(o.place)), rand).filter((o, i, a) => a.findIndex(x => x.place === o.place) === i)).map(o => o.place)});
      if (t.st !== 'DC' && !(t.l === 'NFL' && t.place === 'New York') && !gives(t.place, t.st)) add(`Which state do ${who} play in?`, named(t.st), t.st, {...more});
    }
    // Teams that share a city.
    const single = all.filter(t => alone.has(t.name) && !/area|former/.test(t.place) && !t.name.includes(t.place)), home = {}, from = t => { const c = BANK.team.find(c => c.q.includes(`${t.place} ${t.l} team`)); return c && `${c.q}|${c.a}`; };
    for (const t of single) (home[t.place] ??= []).push(t);
    for (const [place, mine] of Object.entries(home)) {
      const list = shuffle(mine, seeded(place, 1)), n = Math.min(3, list.length), others = Object.keys(home).filter(o => home[o].length > 1 && away(home[o][0], mine[0]));
      if (n > 1) for (let i = 0; i < (list.length > 3 ? list.length : 1); i++) { const some = Array.from({length: n}, (_, j) => list[(i + j) % list.length]), names = some.map(t => t.name);
        add(`Where are the ${names.slice(0, -1).join(', ')} and ${names.at(-1)} from?`, place, mine[0].st, {by: names[0], from: from(some[0]), wrong: rand => three(shuffle(others, rand))}); }
      if (list.length > 2) for (const o of around(mine[0].st, single.filter(o => away(o, mine[0])), o => o.st, seeded(place, 2), 12).slice(0, 4)) add(`Three of these teams are from ${place}. Which one isn’t?`, o.name, o.st,
        {by: o.name, from: from(o), tell: `The ${o.name} are from ${o.place}`, wrong: rand => three(shuffle(list, rand)).map(t => t.name)});
    }
  });
  // Women's basketball and soccer. The Red Bulls are New York's but play in New Jersey.
  list('club', add => {
    const everywhere = Object.values(TEAMS).flat().flatMap(r => r[2].split('/')), all = ['WNBA', 'MLS'].flatMap(l => TEAMS[l].map(squad).flatMap(t => t.names.map(name => ({...t, l, name})))).filter(t => t.name !== 'Red Bulls' && !/LAFC|United|City|Inter|Salt Lake/.test(t.name));
    for (const t of all) {
      const base = BANK.team.find(c => c.q.includes(`${t.place} ${t.l} team`)), more = {by: t.name, from: base && `${base.q}|${base.a}`}, who = `the ${t.name} (${t.l})`;
      add(`Where are ${who} from?`, t.place, t.st, {...more, wrong: rand => three(shuffle(all.filter(o => o.l === t.l && away(o, t)), rand).filter((o, i, a) => a.findIndex(x => x.place === o.place) === i)).map(o => o.place)});
      if (t.st !== 'DC' && !gives(t.place, t.st)) add(`Which state do ${who} play in?`, named(t.st), t.st, more);
      if (everywhere.filter(n => n === t.name).length === 1) add(`Which of these ${t.l} teams is from ${t.place}?`, t.name, t.st, {...more, wrong: rand => three(shuffle(all.filter(o => o.l === t.l && away(o, t)), rand)).map(o => o.name)});
    }
  });

  // Other ways to ask where a city is in Pin the city: by its nickname, as a capital, by a team or by its airport.
  // San Francisco's football team plays 40 miles away, and the Angels nearly 30, so those two are left out.
  const pinWays = (city, st) => [
    ...CAPITALS[st] === city || CAPITALS[st] === 'Saint Paul' && city === 'St. Paul' ? [`Where is the capital of ${named(st)}?`] : [],
    ...NICKS.filter(n => n[2] === st && (n[1] === city || n[1] === `${city} City`) && !DULL.test(n[0])).map(n => `Where is ${n[0]}?`),
    ...LEAGUES.flatMap(l => TEAMS[l].map(squad).filter(t => t.st === st && t.place === city && !(l === 'NFL' && city === 'San Francisco')).flatMap(t => t.names.filter(x => x !== 'Angels').map(x => `Where do the ${x} (${l}) play?`))),
    ...ports.filter(p => p.city === city && p.home === st && p.st === st).map(p => `Where do you land at ${p.code}?`)
  ];
  // All of them, for friend links, or only those a new game may ask.
  const fair = once(() => finds().filter(c => !TWICE.some(city => c.q === `Find the state that ${city} is in`)));
  return {of, closer, finds, fair, pinWays, get: name => lists[name]?.() || [], all: () => Object.keys(lists).flatMap(name => lists[name]()), names: Object.keys(lists), parts: [...Object.values(lists), finds]};   // parts: to make them one at a time
}
