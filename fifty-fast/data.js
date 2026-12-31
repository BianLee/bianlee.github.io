// Question bank. States are written as postal codes.
// Quick questions are [question, answer, states to light up, other accepted answers].
const NICKNAMES = {
  AL:'the Yellowhammer State', AK:'the Last Frontier', AZ:'the Grand Canyon State', AR:'the Natural State', CA:'the Golden State',
  CO:'the Centennial State', CT:'the Constitution State', DE:'the First State', FL:'the Sunshine State', GA:'the Peach State',
  HI:'the Aloha State', ID:'the Gem State', IL:'the Prairie State', IN:'the Hoosier State', IA:'the Hawkeye State',
  KS:'the Sunflower State', KY:'the Bluegrass State', LA:'the Pelican State', ME:'the Pine Tree State', MD:'the Old Line State',
  MA:'the Bay State', MI:'the Wolverine State', MN:'the North Star State', MS:'the Magnolia State', MO:'the Show Me State',
  MT:'the Treasure State', NE:'the Cornhusker State', NV:'the Silver State', NH:'the Granite State', NJ:'the Garden State',
  NM:'the Land of Enchantment', NY:'the Empire State', NC:'the Tar Heel State', ND:'the Peace Garden State', OH:'the Buckeye State',
  OK:'the Sooner State', OR:'the Beaver State', PA:'the Keystone State', RI:'the Ocean State', SC:'the Palmetto State',
  SD:'the Mount Rushmore State', TN:'the Volunteer State', TX:'the Lone Star State', UT:'the Beehive State', VT:'the Green Mountain State',
  VA:'the Old Dominion', WA:'the Evergreen State', WV:'the Mountain State', WI:'the Badger State', WY:'the Equality State'
};
const CAPITALS = {
  AL:'Montgomery', AK:'Juneau', AZ:'Phoenix', AR:'Little Rock', CA:'Sacramento', CO:'Denver', CT:'Hartford', DE:'Dover', FL:'Tallahassee',
  GA:'Atlanta', HI:'Honolulu', ID:'Boise', IL:'Springfield', IN:'Indianapolis', IA:'Des Moines', KS:'Topeka', KY:'Frankfort',
  LA:'Baton Rouge', ME:'Augusta', MD:'Annapolis', MA:'Boston', MI:'Lansing', MN:'Saint Paul', MS:'Jackson', MO:'Jefferson City',
  MT:'Helena', NE:'Lincoln', NV:'Carson City', NH:'Concord', NJ:'Trenton', NM:'Santa Fe', NY:'Albany', NC:'Raleigh', ND:'Bismarck',
  OH:'Columbus', OK:'Oklahoma City', OR:'Salem', PA:'Harrisburg', RI:'Providence', SC:'Columbia', SD:'Pierre', TN:'Nashville',
  TX:'Austin', UT:'Salt Lake City', VT:'Montpelier', VA:'Richmond', WA:'Olympia', WV:'Charleston', WI:'Madison', WY:'Cheyenne'
};
const LANDMARKS = {
  CA:['Yosemite','the Golden Gate Bridge'], UT:['Zion National Park','Arches National Park'], ME:['Acadia National Park'], FL:['the Everglades'],
  MT:['Glacier National Park','the Little Bighorn battlefield'], OR:['Crater Lake'], NM:['Carlsbad Caverns','Roswell'], KY:['Mammoth Cave','Churchill Downs'],
  SD:['Badlands National Park'], AK:['Denali'], TX:['Big Bend National Park','the Alamo'], WA:['Olympic National Park','the Space Needle'],
  CO:['Rocky Mountain National Park','Pikes Peak'], VA:['Shenandoah National Park','Monticello'], SC:['Congaree National Park','Fort Sumter'],
  MN:['Voyageurs National Park','the Mall of America'], OH:['Cuyahoga Valley National Park'], MI:['Isle Royale','Mackinac Island'],
  AR:['Hot Springs National Park'], NV:['Great Basin National Park','Area 51'], WV:['New River Gorge'], MO:['the Gateway Arch'],
  ND:['Theodore Roosevelt National Park'], HI:['Haleakalā','Pearl Harbor'], AZ:['Petrified Forest National Park'], WY:['Devils Tower'],
  ID:['Craters of the Moon'], PA:['Gettysburg','the Liberty Bell'], NE:['Chimney Rock'], TN:['Graceland'], NC:['the Biltmore Estate','the Outer Banks'],
  MA:['Cape Cod','Plymouth Rock'], WI:['Door County'], NY:['the Finger Lakes','Cooperstown'], IA:['the Field of Dreams'], NH:['Mount Washington'],
  AL:['Talladega Superspeedway'], VT:['the ski town of Stowe'], RI:['the Newport mansions'], CT:['Mystic Seaport'], MD:['Fort McHenry'],
  NJ:['the Atlantic City boardwalk'], GA:['Stone Mountain'], LA:['Bourbon Street'], MS:['the Vicksburg battlefield'], KS:['Dodge City'],
  IN:['the University of Notre Dame'], IL:['the Willis Tower']
};
const CITIES = {
  NE:['Omaha'], OK:['Tulsa'], KS:['Wichita'], NV:['Reno'], ND:['Fargo'], SD:['Sioux Falls'], WA:['Spokane'], TX:['El Paso'], AZ:['Tucson'],
  WI:['Milwaukee'], MN:['Duluth'], AK:['Anchorage','Fairbanks'], VT:['Burlington'], GA:['Savannah'], TN:['Chattanooga'], KY:['Louisville'], OH:['Toledo','Cincinnati'],
  MI:['Grand Rapids'], NY:['Buffalo'], PA:['Pittsburgh'], AL:['Mobile'], MS:['Biloxi'], LA:['Shreveport'], IA:['Cedar Rapids'], IN:['Fort Wayne'],
  IL:['Rockford'], ME:['Bangor'], CT:['New Haven'], MA:['Worcester'], NJ:['Hoboken'], MD:['Baltimore'], VA:['Roanoke'], WV:['Morgantown'],
  MT:['Billings'], ID:["Coeur d'Alene"], WY:['Casper'], UT:['Provo'], CO:['Boulder'], NM:['Albuquerque'], OR:['Eugene'], CA:['Fresno'], HI:['Hilo'],
  AR:['Bentonville'], SC:['Myrtle Beach'], NC:['Asheville'], NH:['Nashua'], RI:['Pawtucket'], DE:['Rehoboth Beach'], FL:['Tampa'], MO:['Branson']
};
const FACTS = [
  ['What is the largest state by area?','Alaska','AK'],
  ['What is the smallest state by area?','Rhode Island','RI'],
  ['Which state has the most people?','California','CA'],
  ['Which state has the fewest people?','Wyoming','WY'],
  ['What is the second-largest state by area?','Texas','TX'],
  ['What is the tallest mountain in the US?','Denali','AK',['McKinley']],
  ['What is the deepest lake in the US?','Crater Lake','OR'],
  ['Which Great Lake is the largest?','Lake Superior','MN WI MI'],
  ['Which Great Lake is entirely inside the US?','Lake Michigan','MI WI IL IN'],
  ['What is the longest river in the US?','Missouri River','MT ND SD NE IA KS MO'],
  ['Which river carved the Grand Canyon?','Colorado River','AZ'],
  ['Which river separates Texas from Mexico?','Rio Grande','TX'],
  ['Which river runs through Washington, D.C.?','Potomac River','DC MD VA'],
  ['Which river flows past St. Louis and New Orleans?','Mississippi River','MO LA'],
  ['Which state borders only one other state?','Maine','ME'],
  ['Which state has a one-syllable name?','Maine','ME'],
  ['What is the lowest point in the US?','Death Valley','CA',['Badwater Basin','Badwater']],
  ['Which state east of the Mississippi has the most land?','Georgia','GA'],
  ['Which state joined the Union last?','Hawaii','HI'],
  ['Which of the lower 48 states joined the Union last?','Arizona','AZ'],
  ['Which state has parishes instead of counties?','Louisiana','LA'],
  ['Which state has a one-house legislature?','Nebraska','NE'],
  ['Which state has a flag that is not a rectangle?','Ohio','OH'],
  ['What is the only letter not in any state name?','Q',''],
  ['Which state joins Utah, Arizona and New Mexico at the Four Corners?','Colorado','CO UT AZ NM'],
  ['Which of the lower 48 states has the longest coastline?','Florida','FL'],
  ['Which state is made up entirely of islands?','Hawaii','HI'],
  ['What is the biggest city in the US?','New York City','NY',['New York','NYC']],
  ['What is the second-biggest city in the US?','Los Angeles','CA',['LA']],
  ['What is the biggest city in Texas?','Houston','TX'],
  ['What is the biggest city in Illinois?','Chicago','IL'],
  ['Which state sits between Vermont and Maine?','New Hampshire','NH'],
  ['Which famous falls sit on the border of New York and Canada?','Niagara Falls','NY',['Niagara']],
  ['What was the first US national park?','Yellowstone','WY MT ID'],
  ['What is the most visited US national park?','Great Smoky Mountains','TN NC',['Smoky Mountains','Great Smokies','Smokies','Smoky Mountain','Great Smoky Mountain']],
  ['Which state capital is the farthest north?','Juneau','AK'],
  ['Which state capital is the farthest south?','Honolulu','HI'],
  ['Which state capital has the highest elevation?','Santa Fe','NM'],
  ['Which state capital has the fewest people?','Montpelier','VT'],
  ['Which state capital has the most people?','Phoenix','AZ'],
  ['Which state is split in two by the Straits of Mackinac?','Michigan','MI'],
  ['Which mountain range runs from Alabama to Maine?','Appalachian Mountains','AL GA TN NC VA WV MD PA NJ NY CT MA VT NH ME',['Appalachians','Appalachian','Appalachia']],
  ['Which strait separates Alaska from Russia?','Bering Strait','AK',['Bering']],
  ['Which island chain trails off southwest Alaska?','Aleutian Islands','AK',['Aleutians','Aleutian']],
  ['What is the largest saltwater lake in the US?','Great Salt Lake','UT'],
  ['Which state borders three Canadian provinces?','Montana','MT'],
  ['Missouri borders eight states. Which other state does too?','Tennessee','TN'],
  ['Which state holds the center point of the lower 48?','Kansas','KS'],
  ['Which state gave the land that Washington, D.C. stands on?','Maryland','MD DC'],
  ['Which state split away from Virginia in 1863?','West Virginia','WV'],
  ['Which state did the US buy from Russia?','Alaska','AK'],
  ['Which state was its own republic from 1836 to 1845?','Texas','TX']
];
// List rounds: [prompt, states]
const LISTS = [
  ['states that border Missouri','AR IA IL KS KY NE OK TN'],
  ['states that border Tennessee','AL AR GA KY MO MS NC VA'],
  ['states that border Kentucky','IL IN MO OH TN VA WV'],
  ['states the Mississippi River touches','MN WI IA IL MO KY TN AR MS LA'],
  ['states on the Atlantic coast','ME NH MA RI CT NY NJ DE MD VA NC SC GA FL'],
  ['states that touch a Great Lake','MN WI IL IN MI OH PA NY'],
  ['original colonies','NH MA RI CT NY NJ PA DE MD VA NC SC GA'],
  ['states that start with M','ME MD MA MI MN MS MO MT'],
  ['states that start with N','NE NV NH NJ NM NY NC ND'],
  ['states with two-word names','NH NJ NM NY NC ND RI SC SD WV'],
  ['states on the Appalachian Trail','GA TN NC VA WV MD PA NJ NY CT MA VT NH ME'],
  ['states on Route 66','IL MO KS OK TX NM AZ CA'],
  ['states that left to form the Confederacy','SC MS FL AL GA LA TX VA AR TN NC'],
  ['states crossed by Interstate 90','WA ID MT WY SD MN WI IL IN OH PA NY MA'],
  ['states that end with the letter A','AL AK AZ CA FL GA IN IA LA MN MT NE NV NC ND OK PA SC SD VA WV']
];

// Major college teams, the only ones asked outside hard mode: state, school, team name, other accepted answers (short forms and costumed mascots).
// Team names checked in December 2026 against Wikipedia's lists of NCAA Division I schools and FBS football programs.
const SCHOOLS = `
AL|the University of Alabama|Crimson Tide|Tide,Big Al,Elephant
AL|Auburn University|Tigers|Aubie
AR|the University of Arkansas|Razorbacks|Hogs,Tusk
FL|the University of Florida|Gators|Albert,Alligators
GA|the University of Georgia|Bulldogs|Uga,Hairy Dawg,Dawgs
KY|the University of Kentucky|Wildcats
LA|Louisiana State University|Tigers|Mike the Tiger
MS|the University of Mississippi|Rebels|Landshark,Tony the Landshark
MS|Mississippi State University|Bulldogs|Bully
MO|the University of Missouri|Tigers|Truman the Tiger
OK|the University of Oklahoma|Sooners|Sooner Schooner
SC|the University of South Carolina|Gamecocks|Cocky
TN|the University of Tennessee|Volunteers|Vols,Smokey
TX|the University of Texas|Longhorns|Bevo
TX|Texas A&M University|Aggies|Reveille
TN|Vanderbilt University|Commodores
IL|the University of Illinois|Fighting Illini|Illini
IN|Indiana University|Hoosiers
IA|the University of Iowa|Hawkeyes|Herky
MD|the University of Maryland|Terrapins|Terps,Testudo
MI|the University of Michigan|Wolverines
MI|Michigan State University|Spartans|Sparty
MN|the University of Minnesota|Golden Gophers|Gophers,Goldy Gopher
NE|the University of Nebraska|Cornhuskers|Huskers,Herbie Husker
IL|Northwestern University|Wildcats
OH|Ohio State University|Buckeyes|Brutus,Brutus Buckeye
OR|the University of Oregon|Ducks|Puddles
PA|Penn State University|Nittany Lions|Lions
IN|Purdue University|Boilermakers|Purdue Pete
NJ|Rutgers University|Scarlet Knights|Knights
CA|UCLA|Bruins|Joe Bruin
CA|the University of Southern California|Trojans|Traveler,Tommy Trojan
WA|the University of Washington|Huskies|Dubs
WI|the University of Wisconsin|Badgers|Bucky,Bucky Badger
AZ|the University of Arizona|Wildcats
AZ|Arizona State University|Sun Devils|Sparky
TX|Baylor University|Bears
UT|Brigham Young University|Cougars|Cosmo
OH|the University of Cincinnati|Bearcats
CO|the University of Colorado|Buffaloes|Buffs,Buffalos,Ralphie
TX|the University of Houston|Cougars|Coogs,Shasta
IA|Iowa State University|Cyclones
KS|the University of Kansas|Jayhawks|Big Jay
KS|Kansas State University|Wildcats|Willie the Wildcat
OK|Oklahoma State University|Cowboys|Pistol Pete,Pokes
TX|Texas Christian University|Horned Frogs|Frogs,SuperFrog
TX|Texas Tech University|Red Raiders|Masked Rider,Raiders
FL|the University of Central Florida|Knights|Knightro
UT|the University of Utah|Utes|Swoop
WV|West Virginia University|Mountaineers
MA|Boston College|Eagles
CA|the University of California, Berkeley|Golden Bears|Bears,Oski
SC|Clemson University|Tigers
NC|Duke University|Blue Devils
FL|Florida State University|Seminoles|Noles
GA|Georgia Tech|Yellow Jackets|Jackets,Buzz
KY|the University of Louisville|Cardinals|Cards
FL|the University of Miami|Hurricanes|Canes,Sebastian the Ibis,Ibis
NC|North Carolina State University|Wolfpack|Wolf Pack
NC|the University of North Carolina|Tar Heels|Tarheels,Rameses
PA|the University of Pittsburgh|Panthers
TX|Southern Methodist University|Mustangs|Peruna
CA|Stanford University|Cardinal|Tree
NY|Syracuse University|Orange|Otto,Otto the Orange
VA|the University of Virginia|Cavaliers|Cavs,Wahoos,Hoos
VA|Virginia Tech|Hokies|HokieBird
NC|Wake Forest University|Demon Deacons|Deacons
OR|Oregon State University|Beavers|Benny Beaver
WA|Washington State University|Cougars|Cougs
IN|the University of Notre Dame|Fighting Irish|Irish,Leprechaun
CT|the University of Connecticut|Huskies
DC|Georgetown University|Hoyas|Bulldogs,Jack the Bulldog
PA|Villanova University|Wildcats
WA|Gonzaga University|Bulldogs|Zags,Spike
ID|Boise State University|Broncos
MA|Harvard University|Crimson
CT|Yale University|Bulldogs|Handsome Dan
NJ|Princeton University|Tigers
NY|the US Military Academy (Army)|Black Knights|Knights
MD|the US Naval Academy|Midshipmen|Mids,Goat,Bill the Goat
NV|UNLV|Rebels|Runnin Rebels`.trim().split('\n').map(r => r.split('|'));

// Pro teams based in the US, by league: state, place, team, other accepted answers. Checked against Wikipedia in December 2026.
// Places with two teams in a league list both, and either one counts. MLS clubs named only for their city, such as Nashville SC, are left out.
const TEAMS = {
  NFL: `
NY|Buffalo|Bills
FL|Miami|Dolphins
MA|New England|Patriots|Pats
MD|Baltimore|Ravens
OH|Cincinnati|Bengals
OH|Cleveland|Browns
PA|Pittsburgh|Steelers
TX|Houston|Texans
IN|Indianapolis|Colts
FL|Jacksonville|Jaguars|Jags
TN|Tennessee|Titans
CO|Denver|Broncos
MO|Kansas City|Chiefs
NV|Las Vegas|Raiders
CA|Los Angeles|Chargers/Rams
TX|Dallas|Cowboys
NY|New York|Giants/Jets
PA|Philadelphia|Eagles
DC|Washington|Commanders
IL|Chicago|Bears
MI|Detroit|Lions
WI|Green Bay|Packers
MN|Minnesota|Vikings
GA|Atlanta|Falcons
NC|Carolina|Panthers
LA|New Orleans|Saints
FL|Tampa Bay|Buccaneers|Bucs
AZ|Arizona|Cardinals
CA|San Francisco|49ers|Niners,Forty Niners
WA|Seattle|Seahawks`,
  NBA: `
MA|Boston|Celtics
NY|Brooklyn|Nets
NY|New York|Knicks
PA|Philadelphia|76ers|Sixers,Seventy Sixers
IL|Chicago|Bulls
OH|Cleveland|Cavaliers|Cavs
MI|Detroit|Pistons
IN|Indiana|Pacers
WI|Milwaukee|Bucks
GA|Atlanta|Hawks
NC|Charlotte|Hornets
FL|Miami|Heat
FL|Orlando|Magic
DC|Washington|Wizards
CO|Denver|Nuggets
MN|Minnesota|Timberwolves|Wolves
OK|Oklahoma City|Thunder
OR|Portland|Trail Blazers|Blazers
UT|Utah|Jazz
CA|San Francisco|Warriors|Golden State Warriors
CA|Los Angeles|Clippers/Lakers
AZ|Phoenix|Suns
CA|Sacramento|Kings
TX|Dallas|Mavericks|Mavs
TX|Houston|Rockets
TN|Memphis|Grizzlies
LA|New Orleans|Pelicans
TX|San Antonio|Spurs`,
  MLB: `
MD|Baltimore|Orioles
MA|Boston|Red Sox
NY|New York|Mets/Yankees
FL|Tampa Bay|Rays
IL|Chicago|Cubs/White Sox
OH|Cleveland|Guardians
MI|Detroit|Tigers
MO|Kansas City|Royals
MN|Minnesota|Twins
TX|Houston|Astros
CA|Los Angeles|Angels/Dodgers
WA|Seattle|Mariners
TX|Dallas area|Rangers|Texas Rangers
GA|Atlanta|Braves
FL|Miami|Marlins
PA|Philadelphia|Phillies
DC|Washington|Nationals|Nats
OH|Cincinnati|Reds
WI|Milwaukee|Brewers
PA|Pittsburgh|Pirates
MO|St. Louis|Cardinals|Cards
AZ|Arizona|Diamondbacks|Dbacks,D-backs
CO|Colorado|Rockies
CA|San Diego|Padres
CA|San Francisco|Giants
CA|former Oakland|Athletics|A's`,
  NHL: `
NC|Carolina|Hurricanes|Canes
OH|Columbus|Blue Jackets
NJ|New Jersey|Devils
NY|New York|Islanders/Rangers
PA|Philadelphia|Flyers
PA|Pittsburgh|Penguins|Pens
DC|Washington|Capitals|Caps
MA|Boston|Bruins
NY|Buffalo|Sabres|Sabers
MI|Detroit|Red Wings
FL|Miami area|Panthers|Florida Panthers
FL|Tampa Bay|Lightning|Bolts
IL|Chicago|Blackhawks
CO|Colorado|Avalanche|Avs
TX|Dallas|Stars
MN|Minnesota|Wild
TN|Nashville|Predators|Preds
MO|St. Louis|Blues
UT|Utah|Mammoth
CA|Anaheim|Ducks
CA|Los Angeles|Kings
CA|San Jose|Sharks
WA|Seattle|Kraken
NV|Las Vegas|Golden Knights|Knights`,
  WNBA: `
GA|Atlanta|Dream
IL|Chicago|Sky
IN|Indiana|Fever
NY|New York|Liberty
DC|Washington|Mystics
TX|Dallas|Wings
CA|San Francisco|Valkyries|Golden State Valkyries,Valks
TX|Houston|Comets
NV|Las Vegas|Aces
CA|Los Angeles|Sparks
MN|Minnesota|Lynx
AZ|Phoenix|Mercury
OR|Portland|Fire
WA|Seattle|Storm`,
  MLS: `
MA|New England|Revolution|Revs
IL|Chicago|Fire
CA|San Jose|Earthquakes|Quakes
TX|Houston|Dynamo
PA|Philadelphia|Union
OH|Columbus|Crew
CA|Los Angeles|Galaxy/LAFC|LA Galaxy,Los Angeles FC
OR|Portland|Timbers
WA|Seattle|Sounders
UT|Utah|Real Salt Lake|RSL
MN|Minnesota|Minnesota United|United,Loons
CO|Colorado|Rapids
NY|New York|Red Bulls/New York City FC|NYCFC,New York City
FL|Miami|Inter Miami|Inter
GA|Atlanta|Atlanta United|United
DC|Washington|D.C. United|United
MO|Kansas City|Sporting Kansas City|Sporting,Sporting KC`,
  NWSL: `
CA|Los Angeles|Angel City
CA|San Jose|Bay FC|Bay
MA|Boston|Legacy
IL|Chicago|Stars
CO|Denver|Summit
NJ|New Jersey|Gotham FC|Gotham
TX|Houston|Dash
MO|Kansas City|Current
NC|North Carolina|Courage
FL|Orlando|Pride
OR|Portland|Thorns
KY|Louisville|Racing Louisville|Racing
CA|San Diego|Wave
WA|Seattle|Reign
UT|Utah|Royals
DC|Washington|Spirit`,
  UFL: `
CO|Colorado|Stampede
OH|Columbus|Aviators
TX|Dallas|Renegades
DC|Washington|Defenders|DC Defenders
KY|Louisville|Kings
FL|Orlando|Storm
RI|Rhode Island|Breakers
MO|St. Louis|Battlehawks`
};
for (const k in TEAMS) TEAMS[k] = TEAMS[k].trim().split('\n').map(r => r.split('|'));
// Area codes, each with the best known city it covers. Only codes with one clear main city, and never two that cover the same place.
// Checked December 31, 2026 against the numbering plan's own list (nanpa.com, through the npm package areacodes). A new code laid over an old
// one changes nothing here, since the old one stays.
const AREA_CODES = {
  well: `
    212 New York, NY; 213 Los Angeles, CA; 312 Chicago, IL; 713 Houston, TX; 602 Phoenix, AZ; 215 Philadelphia, PA; 210 San Antonio, TX;
    619 San Diego, CA; 214 Dallas, TX; 817 Fort Worth, TX; 904 Jacksonville, FL; 512 Austin, TX; 408 San Jose, CA; 704 Charlotte, NC;
    614 Columbus, OH; 317 Indianapolis, IN; 415 San Francisco, CA; 206 Seattle, WA; 303 Denver, CO; 615 Nashville, TN; 405 Oklahoma City, OK;
    202 Washington, DC; 915 El Paso, TX; 702 Las Vegas, NV; 617 Boston, MA; 313 Detroit, MI; 502 Louisville, KY; 503 Portland, OR; 901 Memphis, TN;
    410 Baltimore, MD; 414 Milwaukee, WI; 505 Albuquerque, NM; 520 Tucson, AZ; 916 Sacramento, CA; 404 Atlanta, GA; 816 Kansas City, MO;
    919 Raleigh, NC; 305 Miami, FL; 402 Omaha, NE; 757 Virginia Beach, VA; 510 Oakland, CA; 612 Minneapolis, MN; 918 Tulsa, OK; 813 Tampa, FL;
    316 Wichita, KS; 216 Cleveland, OH; 504 New Orleans, LA; 808 Honolulu, HI; 407 Orlando, FL; 412 Pittsburgh, PA; 513 Cincinnati, OH;
    314 St. Louis, MO; 801 Salt Lake City, UT; 716 Buffalo, NY; 804 Richmond, VA; 907 Anchorage, AK; 208 Boise, ID; 401 Providence, RI`,
  harder: `
    559 Fresno, CA; 719 Colorado Springs, CO; 562 Long Beach, CA; 661 Bakersfield, CA; 859 Lexington, KY; 973 Newark, NJ; 361 Corpus Christi, TX;
    336 Greensboro, NC; 651 St. Paul, MN; 201 Jersey City, NJ; 608 Madison, WI; 775 Reno, NV; 260 Fort Wayne, IN; 806 Lubbock, TX; 956 Laredo, TX;
    727 St. Petersburg, FL; 419 Toledo, OH; 256 Huntsville, AL; 509 Spokane, WA; 253 Tacoma, WA; 225 Baton Rouge, LA; 508 Worcester, MA;
    605 Sioux Falls, SD; 515 Des Moines, IA; 501 Little Rock, AR; 585 Rochester, NY; 850 Tallahassee, FL; 865 Knoxville, TN; 616 Grand Rapids, MI;
    251 Mobile, AL; 205 Birmingham, AL; 334 Montgomery, AL; 423 Chattanooga, TN; 330 Akron, OH; 954 Fort Lauderdale, FL; 541 Eugene, OR;
    318 Shreveport, LA; 843 Charleston, SC; 478 Macon, GA; 203 Bridgeport, CT; 912 Savannah, GA; 352 Gainesville, FL; 254 Waco, TX; 815 Rockford, IL;
    803 Columbia, SC; 315 Syracuse, NY; 601 Jackson, MS; 319 Cedar Rapids, IA; 937 Dayton, OH; 701 Fargo, ND; 785 Topeka, KS; 337 Lafayette, LA;
    734 Ann Arbor, MI; 860 Hartford, CT; 406 Billings, MT; 603 Manchester, NH; 302 Wilmington, DE; 207 Portland, ME; 307 Cheyenne, WY;
    304 Charleston, WV; 802 Burlington, VT; 714 Anaheim, CA; 209 Stockton, CA; 951 Riverside, CA; 910 Fayetteville, NC; 914 Yonkers, NY;
    913 Overland Park, KS`
};
