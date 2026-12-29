// The rest of the NCAA: state, school, team name, other accepted answers. Only hard mode asks most of these; the ones easy mode asks too are at the end. The major schools are in data.js and questions.js.
// A slash separates the names of men's and women's teams. Either one counts.
// Team names taken in December 2026 from Wikipedia's lists of NCAA Division I, II and III institutions.
const MORE_SCHOOLS = [
  // Division I, better known
  `IN|Butler University|Bulldogs
NE|Creighton University|Bluejays|Blue Jays
WI|Marquette University|Golden Eagles|Eagles
NY|St. John's University|Red Storm
OH|Xavier University|Musketeers
RI|Providence College|Friars
CA|San Diego State University|Aztecs
TN|the University of Memphis|Tigers
LA|Tulane University|Green Wave
NY|Cornell University|Big Red
NH|Dartmouth College|Big Green
PA|the University of Pennsylvania|Quakers
CO|the US Air Force Academy|Falcons
NC|Appalachian State University|Mountaineers
NV|the University of Nevada, Reno|Wolf Pack|Wolfpack`,
  // Division I
  `AL|Alabama A&M University|Bulldogs
AL|Alabama State University|Hornets
AL|Jacksonville State University|Gamecocks
AL|Samford University|Bulldogs
AL|Troy University|Trojans
AL|the University of Alabama at Birmingham (UAB)|Blazers
AL|the University of North Alabama|Lions
AL|the University of South Alabama|Jaguars
AR|Arkansas State University|Red Wolves
AR|the University of Arkansas at Little Rock|Trojans
AR|the University of Arkansas at Pine Bluff|Golden Lions
AR|the University of Central Arkansas|Bears
AZ|Grand Canyon University|Antelopes|Lopes
AZ|Northern Arizona University|Lumberjacks
CA|California Baptist University|Lancers
CA|Cal Poly San Luis Obispo|Mustangs
CA|Cal State Bakersfield|Roadrunners
CA|Cal State Fullerton|Titans
CA|Cal State Northridge|Matadors
CA|Fresno State|Bulldogs
CA|Long Beach State University|Beach|The Beach
CA|Loyola Marymount University|Lions
CA|Pepperdine University|Waves
CA|Sacramento State|Hornets
CA|Saint Mary's College of California|Gaels
CA|San Jose State University|Spartans
CA|Santa Clara University|Broncos
CA|the University of San Diego|Toreros
CA|the University of San Francisco|Dons
CA|the University of the Pacific|Tigers
CA|UC Davis|Aggies
CA|UC Irvine|Anteaters
CA|UC Riverside|Highlanders
CA|UC San Diego|Tritons
CA|UC Santa Barbara|Gauchos
CO|Colorado State University|Rams
CO|the University of Denver|Pioneers
CO|the University of Northern Colorado|Bears
CT|Central Connecticut State University|Blue Devils
CT|Fairfield University|Stags
CT|Quinnipiac University|Bobcats
CT|Sacred Heart University|Pioneers
CT|the University of New Haven|Chargers
DC|American University|Eagles
DC|George Washington University|Revolutionaries
DC|Howard University|Bison
DE|Delaware State University|Hornets
FL|Bethune-Cookman University|Wildcats
FL|Florida A&M University|Rattlers
FL|Florida Atlantic University|Owls
FL|Florida Gulf Coast University|Eagles
FL|Florida International University|Panthers
FL|Jacksonville University|Dolphins
FL|Stetson University|Hatters
FL|the University of North Florida|Ospreys
FL|the University of South Florida|Bulls
FL|the University of West Florida|Argonauts|Argos
GA|Georgia Southern University|Eagles
GA|Georgia State University|Panthers
GA|Kennesaw State University|Owls
GA|Mercer University|Bears
GA|the University of West Georgia|Wolves
IA|Drake University|Bulldogs
IA|the University of Northern Iowa|Panthers
ID|Idaho State University|Bengals
ID|the University of Idaho|Vandals
IL|Bradley University|Braves
IL|Chicago State University|Cougars
IL|DePaul University|Blue Demons
IL|Eastern Illinois University|Panthers
IL|Illinois State University|Redbirds
IL|Loyola University Chicago|Ramblers
IL|Northern Illinois University|Huskies
IL|Southern Illinois University|Salukis
IL|Southern Illinois University Edwardsville|Cougars
IL|the University of Illinois Chicago (UIC)|Flames
IL|Western Illinois University|Leathernecks
IN|Ball State University|Cardinals
IN|Indiana State University|Sycamores
IN|IU Indianapolis|Jaguars
IN|Purdue University Fort Wayne|Mastodons
IN|the University of Evansville|Purple Aces|Aces
IN|the University of Southern Indiana|Screaming Eagles
IN|Valparaiso University|Beacons
KS|Wichita State University|Shockers
KY|Bellarmine University|Knights
KY|Eastern Kentucky University|Colonels
KY|Morehead State University|Eagles
KY|Murray State University|Racers
KY|Northern Kentucky University|Norse
KY|Western Kentucky University|Hilltoppers
LA|Grambling State University|Tigers
LA|Louisiana Tech University|Bulldogs
LA|LSU New Orleans|Privateers
LA|McNeese State University|Cowboys
LA|Nicholls State University|Colonels
LA|Northwestern State University|Demons
LA|Southeastern Louisiana University|Lions
LA|Southern University|Jaguars
LA|the University of Louisiana at Lafayette|Ragin' Cajuns|Cajuns,Raging Cajuns
LA|the University of Louisiana Monroe|Warhawks
MA|Boston University|Terriers
MA|the College of the Holy Cross|Crusaders
MA|Merrimack College|Warriors
MA|Northeastern University|Huskies
MA|Stonehill College|Skyhawks
MA|the University of Massachusetts Amherst|Minutemen|Minutewomen
MA|UMass Lowell|River Hawks
MD|Coppin State University|Eagles
MD|Loyola University Maryland|Greyhounds
MD|Morgan State University|Bears
MD|Mount St. Mary's University|Mountaineers
MD|Towson University|Tigers
MD|the University of Maryland, Baltimore County (UMBC)|Retrievers
MD|the University of Maryland Eastern Shore|Hawks
MI|Central Michigan University|Chippewas|Chips
MI|Eastern Michigan University|Eagles
MI|Oakland University|Golden Grizzlies|Grizzlies
MI|the University of Detroit Mercy|Titans
MI|Western Michigan University|Broncos
MN|the University of St. Thomas (Minnesota)|Tommies
MO|Lindenwood University|Lions
MO|Missouri State University|Bears
MO|Saint Louis University|Billikens
MO|Southeast Missouri State University|Redhawks
MO|the University of Missouri-Kansas City|Roos|Kangaroos
MS|Alcorn State University|Braves
MS|Jackson State University|Tigers
MS|Mississippi Valley State University|Delta Devils
MS|the University of Southern Mississippi|Golden Eagles
MT|Montana State University|Bobcats
NC|Campbell University|Fighting Camels|Camels
NC|Davidson College|Wildcats
NC|East Carolina University|Pirates
NC|Elon University|Phoenix
NC|Gardner-Webb University|Runnin' Bulldogs|Bulldogs,Running Bulldogs
NC|High Point University|Panthers
NC|North Carolina A&T State University|Aggies
NC|North Carolina Central University|Eagles
NC|Queens University of Charlotte|Royals
NC|UNC Asheville|Bulldogs
NC|UNC Charlotte|49ers|Niners
NC|UNC Greensboro|Spartans
NC|UNC Wilmington|Seahawks
NC|Western Carolina University|Catamounts
ND|the University of North Dakota|Fighting Hawks|Hawks
NE|the University of Nebraska Omaha|Mavericks
NJ|Fairleigh Dickinson University|Knights
NJ|Monmouth University|Hawks
NJ|NJIT|Highlanders
NJ|Rider University|Broncs
NJ|Saint Peter's University|Peacocks
NJ|Seton Hall University|Pirates
NM|New Mexico State University|Aggies
NY|Binghamton University|Bearcats
NY|Canisius University|Golden Griffins|Griffins,Griffs
NY|Colgate University|Raiders
NY|Columbia University|Lions
NY|Fordham University|Rams
NY|Hofstra University|Pride
NY|Iona University|Gaels
NY|Le Moyne College|Dolphins
NY|Long Island University|Sharks
NY|Manhattan University|Jaspers
NY|Marist University|Red Foxes
NY|Niagara University|Purple Eagles
NY|Siena University|Saints
NY|St. Bonaventure University|Bonnies
NY|Stony Brook University|Seawolves
NY|the University at Albany|Great Danes
NY|the University at Buffalo|Bulls
NY|Wagner College|Seahawks
OH|Bowling Green State University|Falcons
OH|Cleveland State University|Vikings
OH|Kent State University|Golden Flashes|Flashes
OH|Miami University (Ohio)|RedHawks|Red Hawks
OH|Ohio University|Bobcats
OH|the University of Akron|Zips
OH|the University of Dayton|Flyers
OH|the University of Toledo|Rockets
OH|Wright State University|Raiders
OH|Youngstown State University|Penguins
OK|Oral Roberts University|Golden Eagles
OK|the University of Tulsa|Golden Hurricane|Hurricane
OR|Portland State University|Vikings
OR|the University of Portland|Pilots
PA|Bucknell University|Bison
PA|Drexel University|Dragons
PA|Duquesne University|Dukes
PA|La Salle University|Explorers
PA|Lafayette College|Leopards
PA|Lehigh University|Mountain Hawks
PA|Mercyhurst University|Lakers
PA|Robert Morris University|Colonials
PA|Saint Joseph's University in Philadelphia|Hawks
PA|Temple University|Owls
RI|Brown University|Bears
RI|Bryant University|Bulldogs
SC|Charleston Southern University|Buccaneers|Bucs
SC|Coastal Carolina University|Chanticleers|Chants
SC|the College of Charleston|Cougars
SC|Furman University|Paladins
SC|Presbyterian College|Blue Hose
SC|South Carolina State University|Bulldogs
SC|The Citadel|Bulldogs
SC|USC Upstate|Spartans
SC|Winthrop University|Eagles
SC|Wofford College|Terriers
SD|the University of South Dakota|Coyotes
TN|Austin Peay State University|Governors|Govs
TN|Belmont University|Bruins
TN|East Tennessee State University|Buccaneers|Bucs
TN|Lipscomb University|Bisons|Bison
TN|Middle Tennessee State University|Blue Raiders
TN|Tennessee State University|Tigers
TN|Tennessee Tech University|Golden Eagles
TN|the University of Tennessee at Chattanooga|Mocs
TN|the University of Tennessee at Martin|Skyhawks
TX|Abilene Christian University|Wildcats
TX|East Texas A&M University|Lions
TX|Houston Christian University|Huskies
TX|Lamar University|Cardinals
TX|Prairie View A&M University|Panthers
TX|Rice University|Owls
TX|Sam Houston State University|Bearkats|Bearcats
TX|Stephen F. Austin State University|Lumberjacks
TX|Tarleton State University|Texans
TX|Texas A&M University-Corpus Christi|Islanders
TX|Texas Southern University|Tigers
TX|Texas State University|Bobcats
TX|the University of North Texas|Mean Green
TX|the University of Texas at Arlington|Mavericks
TX|the University of Texas at El Paso (UTEP)|Miners
TX|the University of Texas at San Antonio (UTSA)|Roadrunners
TX|the University of Texas Rio Grande Valley|Vaqueros
TX|the University of the Incarnate Word|Cardinals
UT|Southern Utah University|Thunderbirds
UT|Utah State University|Aggies
UT|Utah Tech University|Trailblazers
UT|Utah Valley University|Wolverines
UT|Weber State University|Wildcats
VA|the College of William & Mary|Tribe
VA|George Mason University|Patriots
VA|Hampton University|Pirates
VA|James Madison University|Dukes
VA|Liberty University|Flames
VA|Longwood University|Lancers
VA|Norfolk State University|Spartans
VA|Old Dominion University|Monarchs
VA|Radford University|Highlanders
VA|the University of Richmond|Spiders
VA|Virginia Commonwealth University (VCU)|Rams
VA|Virginia Military Institute|Keydets
WA|Eastern Washington University|Eagles
WA|Seattle University|Redhawks
WI|the University of Wisconsin-Green Bay|Phoenix
WI|the University of Wisconsin-Milwaukee|Panthers
WV|Marshall University|Thundering Herd|Herd`,
  // Division II
  `AK|the University of Alaska Anchorage|Seawolves
AL|Auburn University at Montgomery|Warhawks
AL|Miles College|Golden Bears
AL|Spring Hill College|Badgers
AL|Tuskegee University|Golden Tigers|Tigers
AL|the University of Alabama in Huntsville|Chargers
AL|the University of Montevallo|Falcons
AL|the University of West Alabama|Tigers
AR|Arkansas Tech University|Wonder Boys/Golden Suns
AR|Harding University|Bisons|Bison
AR|Henderson State University|Reddies
AR|Ouachita Baptist University|Tigers
AR|Southern Arkansas University|Muleriders
AR|the University of Arkansas at Monticello|Boll Weevils/Cotton Blossoms
AR|the University of Arkansas-Fort Smith|Lions
CA|Biola University|Eagles
CA|Cal Poly Humboldt|Lumberjacks
CA|Cal Poly Pomona|Broncos
CA|Cal State Dominguez Hills|Toros
CA|Cal State East Bay|Pioneers
CA|Cal State Los Angeles|Golden Eagles
CA|Cal State Monterey Bay|Otters
CA|Cal State San Bernardino|Coyotes
CA|Cal State San Marcos|Cougars
CA|Chico State|Wildcats
CA|Concordia University Irvine|Golden Eagles
CA|Dominican University of California|Penguins
CA|Fresno Pacific University|Sunbirds
CA|Jessup University|Warriors
CA|Menlo College|Oaks
CA|Point Loma Nazarene University|Sea Lions
CA|San Francisco State University|Gators
CA|Stanislaus State|Warriors
CA|UC Merced|Bobcats
CA|Vanguard University|Lions
CA|Westmont College|Warriors
CO|Adams State University|Grizzlies
CO|Colorado Christian University|Cougars
CO|Colorado Mesa University|Mavericks
CO|Colorado School of Mines|Orediggers
CO|Colorado State University Pueblo|ThunderWolves
CO|Fort Lewis College|Skyhawks
CO|Metropolitan State University of Denver|Roadrunners
CO|Regis University|Rangers
CO|the University of Colorado Colorado Springs|Mountain Lions
CO|Western Colorado University|Mountaineers
CT|Post University|Eagles
CT|Southern Connecticut State University|Owls
CT|the University of Bridgeport|Purple Knights
DC|the University of the District of Columbia|Firebirds
DE|Goldey-Beacom College|Lightning
DE|Wilmington University|Wildcats
FL|Barry University|Buccaneers|Bucs
FL|Eckerd College|Tritons
FL|Edward Waters University|Tigers
FL|Embry-Riddle Aeronautical University|Eagles
FL|Flagler College|Saints
FL|Florida Institute of Technology|Panthers
FL|Florida Southern College|Moccasins|Mocs
FL|Lynn University|Fighting Knights|Knights
FL|Nova Southeastern University|Sharks
FL|Palm Beach Atlantic University|Sailfish
FL|Rollins College|Tars
FL|Saint Leo University|Lions
FL|the University of Tampa|Spartans
GA|Albany State University|Golden Rams|Rams
GA|Augusta University|Jaguars
GA|Clark Atlanta University|Panthers
GA|Clayton State University|Lakers
GA|Columbus State University|Cougars
GA|Emmanuel University|Lions
GA|Fort Valley State University|Wildcats
GA|Georgia College & State University|Bobcats
GA|Georgia Southwestern State University|Hurricanes
GA|Morehouse College|Maroon Tigers|Tigers
GA|Savannah State University|Tigers
GA|Shorter University|Hawks
GA|the University of North Georgia|Nighthawks
GA|Valdosta State University|Blazers
GA|Young Harris College|Mountain Lions
HI|Chaminade University|Silverswords
HI|Hawaii Pacific University|Sharks
HI|the University of Hawaii at Hilo|Vulcans
IA|Upper Iowa University|Peacocks
ID|Northwest Nazarene University|Nighthawks
IL|Lewis University|Flyers
IL|McKendree University|Bearcats
IL|Quincy University|Hawks
IL|Roosevelt University|Lakers
IL|the University of Illinois Springfield|Prairie Stars
IN|Purdue University Northwest|Lions
IN|the University of Indianapolis|Greyhounds
KS|Emporia State University|Hornets
KS|Fort Hays State University|Tigers
KS|Newman University|Jets
KS|Pittsburg State University|Gorillas
KS|Washburn University|Ichabods
KY|Kentucky State University|Thorobreds/Thorobrettes|Thoroughbreds
KY|Kentucky Wesleyan College|Panthers
KY|Thomas More University|Saints
MA|American International College|Yellow Jackets
MA|Assumption University|Greyhounds
MA|Bentley University|Falcons
MD|Bowie State University|Bulldogs
MD|Frostburg State University|Bobcats
MI|Davenport University|Panthers
MI|Ferris State University|Bulldogs
MI|Grand Valley State University|Lakers
MI|Hillsdale College|Chargers
MI|Lake Superior State University|Lakers
MI|Michigan Technological University|Huskies
MI|Northern Michigan University|Wildcats
MI|Northwood University|Timberwolves
MI|Saginaw Valley State University|Cardinals
MI|Wayne State University|Warriors
MN|Bemidji State University|Beavers
MN|Concordia University, St. Paul|Golden Bears
MN|Minnesota State University, Mankato|Mavericks
MN|Minnesota State University Moorhead|Dragons
MN|Southwest Minnesota State University|Mustangs
MN|St. Cloud State University|Huskies
MN|the University of Minnesota Crookston|Golden Eagles
MN|the University of Minnesota Duluth|Bulldogs
MN|Winona State University|Warriors
MO|Drury University|Panthers
MO|Lincoln University in Missouri|Blue Tigers|Tigers
MO|Maryville University|Saints
MO|Missouri S&T|Miners
MO|Missouri Southern State University|Lions
MO|Missouri Western State University|Griffons
MO|Northwest Missouri State University|Bearcats
MO|Rockhurst University|Hawks
MO|Southwest Baptist University|Bearcats
MO|Truman State University|Bulldogs
MO|the University of Central Missouri|Mules/Jennies
MO|the University of Missouri-St. Louis|Tritons
MO|William Jewell College|Cardinals
MS|Delta State University|Statesmen/Lady Statesmen|Fighting Okra
MS|Mississippi Christian University|Choctaws
MT|Montana State University Billings|Yellowjackets|Yellow Jackets
NC|Barton College|Bulldogs
NC|Belmont Abbey College|Crusaders
NC|Catawba College|Indians
NC|Chowan University|Hawks
NC|Elizabeth City State University|Vikings
NC|Fayetteville State University|Broncos
NC|Johnson C. Smith University|Golden Bulls
NC|Lees-McRae College|Bobcats
NC|Lenoir-Rhyne University|Bears
NC|Livingstone College|Blue Bears
NC|Mars Hill University|Lions
NC|Shaw University|Bears
NC|the University of Mount Olive|Trojans
NC|UNC Pembroke|Braves
NC|Wingate University|Bulldogs
NC|Winston-Salem State University|Rams
ND|Minot State University|Beavers
ND|the University of Jamestown|Jimmies
ND|the University of Mary|Marauders
NE|Chadron State College|Eagles
NE|the University of Nebraska at Kearney|Lopers
NE|Wayne State College|Wildcats
NH|Franklin Pierce University|Ravens
NH|Saint Anselm College|Hawks
NH|Southern New Hampshire University|Penmen
NJ|Caldwell University|Cougars
NJ|Felician University|Golden Falcons
NJ|Georgian Court University|Lions
NM|Eastern New Mexico University|Greyhounds
NM|New Mexico Highlands University|Cowboys/Cowgirls
NM|Western New Mexico University|Mustangs
NY|Adelphi University|Panthers
NY|D'Youville University|Saints
NY|Daemen University|Wildcats
NY|Dominican University New York|Chargers
NY|Mercy University|Mavericks
NY|Molloy University|Lions
NY|Pace University|Setters
NY|Queens College|Knights
NY|Roberts Wesleyan University|Redhawks
NY|St. Thomas Aquinas College|Spartans
OH|Ashland University|Eagles
OH|Cedarville University|Yellow Jackets
OH|Central State University|Marauders
OH|Lake Erie College|Storm
OH|Malone University|Pioneers
OH|Ohio Dominican University|Panthers
OH|Tiffin University|Dragons
OH|the University of Findlay|Oilers
OH|Ursuline College|Arrows
OH|Walsh University|Cavaliers
OK|Cameron University|Aggies
OK|East Central University|Tigers
OK|Northeastern State University|RiverHawks|River Hawks
OK|Northwestern Oklahoma State University|Rangers
OK|Oklahoma Baptist University|Bison
OK|Oklahoma Christian University|Eagles
OK|Rogers State University|Hillcats
OK|Southeastern Oklahoma State University|Savage Storm
OK|Southern Nazarene University|Crimson Storm
OK|Southwestern Oklahoma State University|Bulldogs
OK|the University of Central Oklahoma|Bronchos|Broncos
OR|Western Oregon University|Wolves
PA|Bloomsburg University|Huskies
PA|Chestnut Hill College|Griffins
PA|East Stroudsburg University|Warriors
PA|Gannon University|Golden Knights
PA|Holy Family University|Tigers
PA|Indiana University of Pennsylvania|Crimson Hawks
PA|Kutztown University|Golden Bears
PA|Lincoln University in Pennsylvania|Lions
PA|Lock Haven University|Bald Eagles
PA|Mansfield University|Mountaineers
PA|Millersville University|Marauders
PA|PennWest California|Vulcans
PA|PennWest Clarion|Golden Eagles
PA|Point Park University|Pioneers
PA|Seton Hill University|Griffins
PA|Shippensburg University|Raiders
PA|Slippery Rock University|The Rock
PA|Thomas Jefferson University|Rams
PA|the University of Pittsburgh at Johnstown|Mountain Cats
PA|West Chester University|Golden Rams|Rams
SC|Allen University|Yellow Jackets
SC|Anderson University in South Carolina|Trojans
SC|Benedict College|Tigers
SC|Claflin University|Panthers
SC|Coker University|Cobras
SC|Converse University|Valkyries
SC|Erskine College|Flying Fleet|Fleet
SC|Francis Marion University|Patriots
SC|Lander University|Bearcats
SC|Newberry College|Wolves
SC|North Greenville University|Trailblazers
SC|Southern Wesleyan University|Warriors
SC|USC Aiken|Pacers
SC|USC Beaufort|Sand Sharks
SD|Augustana University|Vikings
SD|Black Hills State University|Yellow Jackets
SD|Northern State University|Wolves
SD|South Dakota Mines|Hardrockers
SD|the University of Sioux Falls|Cougars
TN|Carson-Newman University|Eagles
TN|Christian Brothers University|Buccaneers|Bucs
TN|King University|Tornados|Tornadoes,Tornadoe
TN|Lane College|Dragons
TN|LeMoyne-Owen College|Magicians
TN|Lee University|Flames
TN|Lincoln Memorial University|Railsplitters
TN|Trevecca Nazarene University|Trojans
TN|Tusculum University|Pioneers
TN|Union University|Bulldogs
TX|Angelo State University|Rams
TX|Dallas Baptist University|Patriots
TX|Lubbock Christian University|Chaparrals|Chaps
TX|Midwestern State University|Mustangs
TX|St. Edward's University|Hilltoppers
TX|St. Mary's University in San Antonio|Rattlers
TX|Sul Ross State University|Lobos
TX|Texas A&M International University|Dustdevils|Dust Devils
TX|Texas A&M University-Kingsville|Javelinas
TX|Texas Woman's University|Pioneers
TX|the University of Texas at Dallas|Comets
TX|the University of Texas at Tyler|Patriots
TX|the University of Texas Permian Basin|Falcons
TX|West Texas A&M University|Buffaloes|Buffs,Buffalos
UT|Westminster University|Griffins
VA|Emory & Henry University|Wasps
VA|the University of Virginia's College at Wise|Cavaliers|Cavs
VA|Virginia State University|Trojans
VA|Virginia Union University|Panthers
VT|Saint Michael's College|Purple Knights
WA|Central Washington University|Wildcats
WA|Saint Martin's University|Saints
WA|Seattle Pacific University|Falcons
WA|Western Washington University|Vikings
WI|the University of Wisconsin-Parkside|Rangers
WV|Bluefield State University|Big Blues|Big Blue
WV|Concord University|Mountain Lions
WV|Davis & Elkins College|Senators
WV|Fairmont State University|Fighting Falcons|Falcons
WV|Glenville State University|Pioneers
WV|Salem University|Tigers
WV|Shepherd University|Rams
WV|the University of Charleston|Golden Eagles
WV|West Liberty University|Hilltoppers
WV|West Virginia State University|Yellow Jackets
WV|West Virginia Wesleyan College|Bobcats
WV|Wheeling University|Cardinals`,
  // Division III
  `AL|Huntingdon College|Hawks
AR|Hendrix College|Warriors
AR|Lyon College|Scots
AR|the University of the Ozarks|Eagles
CA|Azusa Pacific University|Cougars
CA|Cal Lutheran|Kingsmen/Regals
CA|Caltech|Beavers
CA|Chapman University|Panthers
CA|Claremont-Mudd-Scripps|Stags/Athenas
CA|Occidental College|Tigers
CA|Pomona-Pitzer|Sagehens
CA|UC Santa Cruz|Banana Slugs|Slugs
CA|the University of La Verne|Leopards
CA|the University of Redlands|Bulldogs
CA|Whittier College|Poets
CO|Colorado College|Tigers
CT|Albertus Magnus College|Falcons
CT|Connecticut College|Camels
CT|Eastern Connecticut State University|Warriors
CT|Mitchell College|Mariners
CT|Trinity College in Connecticut|Bantams
CT|the University of Hartford|Hawks
CT|the University of Saint Joseph in Connecticut|Blue Jays
CT|the US Coast Guard Academy|Bears
CT|Wesleyan University|Cardinals
CT|Western Connecticut State University|Wolves
DC|the Catholic University of America|Cardinals
DC|Gallaudet University|Bison
GA|Agnes Scott College|Scotties
GA|Berry College|Vikings
GA|Covenant College|Scots
GA|Emory University|Eagles
GA|LaGrange College|Panthers
GA|Piedmont University|Lions
IA|Buena Vista University|Beavers
IA|Central College in Iowa|Dutch
IA|Coe College|Kohawks
IA|Cornell College|Rams
IA|Grinnell College|Pioneers
IA|Loras College|Duhawks
IA|Luther College|Norse
IA|Simpson College|Storm
IA|the University of Dubuque|Spartans
IA|Wartburg College|Knights
IL|Augustana College|Vikings
IL|Aurora University|Spartans
IL|Benedictine University|Eagles
IL|Blackburn College|Beavers
IL|Concordia University Chicago|Cougars
IL|Dominican University in Illinois|Stars
IL|Elmhurst University|Bluejays|Blue Jays
IL|Eureka College|Red Devils
IL|Greenville University|Panthers
IL|Illinois College|Blueboys/Lady Blues|Blue Boys
IL|Illinois Institute of Technology|Scarlet Hawks
IL|Illinois Wesleyan University|Titans
IL|Knox College|Prairie Fire
IL|Lake Forest College|Foresters
IL|Millikin University|Big Blue
IL|Monmouth College|Scots
IL|North Central College|Cardinals
IL|North Park University|Vikings
IL|Principia College|Panthers
IL|Rockford University|Regents
IL|the University of Chicago|Maroons
IL|Wheaton College in Illinois|Thunder
IN|Anderson University in Indiana|Ravens
IN|DePauw University|Tigers
IN|Earlham College|Quakers
IN|Franklin College|Grizzlies
IN|Hanover College|Panthers
IN|Manchester University|Spartans
IN|Rose-Hulman Institute of Technology|Fightin' Engineers|Engineers,Fighting Engineers
IN|Saint Mary's College in Indiana|Belles
IN|Trine University|Thunder
IN|Wabash College|Little Giants
KY|Asbury University|Eagles
KY|Berea College|Mountaineers
KY|Centre College|Colonels
KY|Spalding University|Golden Eagles
KY|Transylvania University|Pioneers
LA|Centenary College of Louisiana|Gentlemen/Ladies
MA|Amherst College|Mammoths
MA|Babson College|Beavers
MA|Brandeis University|Judges
MA|Bridgewater State University|Bears
MA|Clark University|Cougars
MA|Curry College|Colonels
MA|Dean College|Bulldogs
MA|Elms College|Blazers
MA|Emerson College|Lions
MA|Emmanuel College|Saints
MA|Endicott College|Gulls
MA|Fitchburg State University|Falcons
MA|Framingham State University|Rams
MA|Gordon College|Fighting Scots|Scots
MA|Lasell University|Lasers
MA|Lesley University|Lynx
MA|Massachusetts College of Liberal Arts|Trailblazers
MA|Massachusetts Maritime Academy|Buccaneers|Bucs
MA|MIT|Engineers|Tim the Beaver
MA|Mount Holyoke College|Lyons
MA|Nichols College|Bison
MA|Regis College|Pride
MA|Salem State University|Vikings
MA|Simmons University|Sharks
MA|Smith College|Pioneers
MA|Springfield College|Pride
MA|Suffolk University|Rams
MA|Tufts University|Jumbos
MA|UMass Boston|Beacons
MA|UMass Dartmouth|Corsairs
MA|Wellesley College|Blue
MA|Wentworth Institute of Technology|Leopards
MA|Western New England University|Golden Bears
MA|Westfield State University|Owls
MA|Wheaton College in Massachusetts|Lyons
MA|Williams College|Ephs
MA|Worcester Polytechnic Institute|Engineers
MA|Worcester State University|Lancers
MD|Goucher College|Gophers
MD|Hood College|Blazers
MD|Johns Hopkins University|Blue Jays
MD|McDaniel College|Green Terror
MD|Notre Dame of Maryland University|Gators
MD|Salisbury University|Sea Gulls|Seagulls
MD|St. Mary's College of Maryland|Seahawks
MD|Stevenson University|Mustangs
MD|Washington College|Shoremen
ME|Bates College|Bobcats
ME|Bowdoin College|Polar Bears
ME|Colby College|Mules
ME|Husson University|Eagles
ME|Saint Joseph's College of Maine|Monks
ME|Thomas College|Terriers
ME|the University of Maine at Farmington|Beavers
ME|the University of Maine at Presque Isle|Owls
ME|the University of New England|Nor'easters
ME|the University of Southern Maine|Huskies
MI|Adrian College|Bulldogs
MI|Albion College|Britons
MI|Alma College|Scots
MI|Calvin University|Knights
MI|Hope College|Flying Dutchmen
MI|Kalamazoo College|Hornets
MI|the University of Olivet|Comets
MN|Augsburg University|Auggies
MN|Bethany Lutheran College|Vikings
MN|Bethel University|Royals
MN|Carleton College|Knights
MN|the College of St. Scholastica|Saints
MN|Concordia College in Minnesota|Cobbers
MN|Crown College|Polars
MN|Gustavus Adolphus College|Gusties
MN|Hamline University|Pipers
MN|Macalester College|Scots
MN|Martin Luther College|Knights
MN|North Central University|Rams
MN|Saint John's University in Minnesota|Johnnies
MN|Saint Mary's University of Minnesota|Cardinals
MN|St. Catherine University|Wildcats
MN|St. Olaf College|Oles
MN|the University of Minnesota Morris|Cougars
MN|the University of Northwestern in Minnesota|Eagles
MO|Washington University in St. Louis|Bears
MO|Webster University|Gorloks
MO|Westminster College in Missouri|Blue Jays
MS|Belhaven University|Blazers
MS|Millsaps College|Majors
MS|Mississippi University for Women|Owls
NC|Brevard College|Tornados|Tornadoes,Tornadoe
NC|Greensboro College|Pride
NC|Guilford College|Quakers
NC|Johnson & Wales University in Charlotte|Wildcats
NC|Meredith College|Angels
NC|Methodist University|Monarchs
NC|North Carolina Wesleyan University|Bishops
NC|Pfeiffer University|Falcons
NC|Salem College|Spirits
NC|Warren Wilson College|Owls
NC|William Peace University|Pacers
NE|Nebraska Wesleyan University|Prairie Wolves
NH|Colby-Sawyer College|Chargers
NH|Keene State College|Owls
NH|New England College|Pilgrims
NH|Plymouth State University|Panthers
NH|Rivier University|Raiders
NJ|Centenary University in New Jersey|Cyclones
NJ|the College of New Jersey|Lions
NJ|Drew University|Rangers
NJ|Fairleigh Dickinson University, Florham|Devils
NJ|Kean University|Cougars
NJ|Montclair State University|Red Hawks
NJ|Ramapo College|Roadrunners
NJ|Rowan University|Profs
NJ|Rutgers University-Camden|Scarlet Raptors
NJ|Rutgers University-Newark|Scarlet Raiders
NJ|Saint Elizabeth University|Screaming Eagles
NJ|Stevens Institute of Technology|Ducks
NJ|Stockton University|Ospreys
NJ|William Paterson University|Pioneers
NY|Alfred State College|Pioneers
NY|Alfred University|Saxons
NY|Bard College|Raptors
NY|Baruch College|Bearcats
NY|Brooklyn College|Bulldogs
NY|Buffalo State University|Bengals
NY|City College of New York|Beavers
NY|Clarkson University|Golden Knights
NY|Elmira College|Soaring Eagles
NY|Farmingdale State College|Rams
NY|Hamilton College|Continentals
NY|Hartwick College|Hawks
NY|Hilbert College|Hawks
NY|Hobart College|Statesmen
NY|Houghton University|Highlanders
NY|Hunter College|Hawks
NY|Ithaca College|Bombers
NY|John Jay College|Bloodhounds
NY|Keuka College|Wolves
NY|Lehman College|Lightning
NY|Manhattanville University|Valiants
NY|Medgar Evers College|Cougars
NY|Mount Saint Mary College|Knights
NY|Nazareth University|Golden Flyers
NY|New York University|Violets|Bobcats
NY|Pratt Institute|Cannoneers
NY|Rensselaer Polytechnic Institute|Engineers
NY|Rochester Institute of Technology|Tigers
NY|Russell Sage College|Gators
NY|Sarah Lawrence College|Gryphons
NY|Skidmore College|Thoroughbreds
NY|St. John Fisher University|Cardinals
NY|St. Joseph's University in Brooklyn|Bears
NY|St. Joseph's University on Long Island|Golden Eagles
NY|St. Lawrence University|Saints
NY|SUNY Brockport|Golden Eagles
NY|SUNY Canton|Kangaroos
NY|SUNY Cobleskill|Fighting Tigers
NY|SUNY Cortland|Red Dragons
NY|SUNY Delhi|Broncos
NY|SUNY Fredonia|Blue Devils
NY|SUNY Geneseo|Knights
NY|SUNY Maritime College|Privateers
NY|SUNY Morrisville|Mustangs
NY|SUNY New Paltz|Hawks
NY|SUNY Old Westbury|Panthers
NY|SUNY Oneonta|Red Dragons
NY|SUNY Oswego|Lakers
NY|SUNY Plattsburgh|Cardinals
NY|SUNY Polytechnic Institute|Wildcats
NY|SUNY Potsdam|Bears
NY|SUNY Purchase|Panthers
NY|Union College in New York|Garnet Chargers
NY|the University of Mount Saint Vincent|Dolphins
NY|the University of Rochester|Yellowjackets|Yellow Jackets
NY|the US Merchant Marine Academy|Mariners
NY|Utica University|Pioneers
NY|Vassar College|Brewers
NY|William Smith College|Herons
NY|Yeshiva University|Maccabees|Macs
NY|York College in New York|Cardinals
OH|Baldwin Wallace University|Yellow Jackets
OH|Bluffton University|Beavers
OH|Capital University|Comets
OH|Case Western Reserve University|Spartans
OH|Denison University|Big Red
OH|Franciscan University of Steubenville|Barons
OH|Heidelberg University|Student Princes
OH|Hiram College|Terriers
OH|John Carroll University|Blue Streaks
OH|Kenyon College|Owls
OH|Marietta College|Pioneers
OH|Mount St. Joseph University|Lions
OH|Muskingum University|Fighting Muskies|Muskies
OH|Oberlin College|Yeomen/Yeowomen
OH|Ohio Northern University|Polar Bears
OH|Ohio Wesleyan University|Battling Bishops|Bishops
OH|Otterbein University|Cardinals
OH|the University of Mount Union|Purple Raiders
OH|Wilmington College|Quakers
OH|Wittenberg University|Tigers
OR|George Fox University|Bruins
OR|Lewis & Clark College|Pioneers
OR|Linfield University|Wildcats
OR|Pacific University in Oregon|Boxers
OR|Willamette University|Bearcats
PA|Albright College|Lions
PA|Allegheny College|Gators
PA|Alvernia University|Golden Wolves
PA|Arcadia University|Knights
PA|Bryn Mawr College|Owls
PA|Cairn University|Highlanders
PA|Carlow University|Celtics
PA|Carnegie Mellon University|Tartans
PA|Cedar Crest College|Falcons
PA|Chatham University|Cougars
PA|Delaware Valley University|Aggies
PA|DeSales University|Bulldogs
PA|Dickinson College|Red Devils
PA|Eastern University|Eagles
PA|Elizabethtown College|Blue Jays
PA|Franklin & Marshall College|Diplomats
PA|Geneva College|Golden Tornadoes|Golden Tornados
PA|Gettysburg College|Bullets
PA|Grove City College|Wolverines
PA|Gwynedd Mercy University|Griffins
PA|Haverford College|Fords|Black Squirrels
PA|Immaculata University|Mighty Macs
PA|Juniata College|Eagles
PA|Keystone College|Giants
PA|King's College in Pennsylvania|Monarchs
PA|La Roche University|Redhawks
PA|Lancaster Bible College|Chargers
PA|Lebanon Valley College|Flying Dutchmen
PA|Lycoming College|Warriors
PA|Marywood University|Pacers
PA|Messiah University|Falcons
PA|Misericordia University|Cougars
PA|Moravian University|Greyhounds
PA|Mount Aloysius College|Mounties
PA|Muhlenberg College|Mules
PA|Neumann University|Knights
PA|Penn State Abington|Nittany Lions
PA|Penn State Altoona|Lions
PA|Penn State Behrend|Lions
PA|Penn State Berks|Nittany Lions
PA|Penn State Brandywine|Lions
PA|Penn State Harrisburg|Lions
PA|Pennsylvania College of Technology|Wildcats
PA|Saint Francis University|Red Wolves
PA|Saint Vincent College|Bearcats
PA|Susquehanna University|River Hawks
PA|Swarthmore College|Garnet
PA|Thiel College|Tomcats
PA|the University of Pittsburgh at Bradford|Panthers
PA|the University of Pittsburgh at Greensburg|Bobcats
PA|the University of Scranton|Royals
PA|Ursinus College|Bears
PA|Washington & Jefferson College|Presidents
PA|Waynesburg University|Yellow Jackets
PA|Westminster College in Pennsylvania|Titans
PA|Widener University|Pride
PA|Wilkes University|Colonels
PA|Wilson College|Phoenix
PA|York College of Pennsylvania|Spartans
RI|Johnson & Wales University in Providence|Wildcats
RI|Rhode Island College|Anchormen/Anchorwomen
RI|Roger Williams University|Hawks
RI|Salve Regina University|Seahawks
TN|Maryville College|Scots
TN|Rhodes College|Lynx
TN|the University of the South|Tigers
TX|Austin College|Kangaroos
TX|Concordia University Texas|Tornados|Tornadoes,Tornadoe
TX|East Texas Baptist University|Tigers
TX|Hardin-Simmons University|Cowboys/Cowgirls
TX|Howard Payne University|Yellow Jackets
TX|LeTourneau University|Yellow Jackets
TX|McMurry University|War Hawks
TX|Schreiner University|Mountaineers
TX|Southwestern University|Pirates
TX|Texas Lutheran University|Bulldogs
TX|Trinity University in Texas|Tigers
TX|the University of Dallas|Crusaders
TX|the University of Mary Hardin-Baylor|Crusaders|Cru
TX|the University of St. Thomas (Texas)|Celts
VA|Averett University|Cougars
VA|Batten University|Marlins
VA|Bridgewater College|Eagles
VA|Christopher Newport University|Captains
VA|Eastern Mennonite University|Royals
VA|Hampden-Sydney College|Tigers
VA|Mary Baldwin University|Fighting Squirrels|Squirrels
VA|Marymount University|Saints
VA|Randolph College|WildCats
VA|Randolph-Macon College|Yellow Jackets
VA|Regent University|Royals
VA|Roanoke College|Maroons
VA|Shenandoah University|Hornets
VA|Southern Virginia University|Knights
VA|Sweet Briar College|Vixens
VA|the University of Lynchburg|Hornets
VA|the University of Mary Washington|Eagles
VA|Washington and Lee University|Generals
VT|Middlebury College|Panthers
VT|Norwich University|Cadets
VT|Vermont State University Castleton|Spartans
VT|Vermont State University Johnson|Badgers
VT|Vermont State University Lyndon|Hornets
WA|Pacific Lutheran University|Lutes
WA|the University of Puget Sound|Loggers
WA|Whitman College|Blues
WA|Whitworth University|Pirates
WI|Alverno College|Inferno
WI|Beloit College|Buccaneers|Bucs
WI|Carroll University|Pioneers
WI|Carthage College|Firebirds
WI|Concordia University Wisconsin|Falcons
WI|Edgewood University|Eagles
WI|Lakeland University|Muskies
WI|Lawrence University|Vikings
WI|Maranatha Baptist University|Sabercats
WI|Marian University|Sabres|Sabers
WI|Milwaukee School of Engineering|Raiders
WI|Ripon College|Red Hawks
WI|St. Norbert College|Green Knights
WI|the University of Wisconsin-Eau Claire|Blugolds|Blue Golds
WI|the University of Wisconsin-La Crosse|Eagles
WI|the University of Wisconsin-Oshkosh|Titans
WI|the University of Wisconsin-Platteville|Pioneers
WI|the University of Wisconsin-River Falls|Falcons
WI|the University of Wisconsin-Stevens Point|Pointers
WI|the University of Wisconsin-Stout|Blue Devils
WI|the University of Wisconsin-Superior|Yellow Jackets
WI|the University of Wisconsin-Whitewater|Warhawks
WI|Wisconsin Lutheran College|Warriors
WV|Bethany College|Bison`
].flatMap(d => d.split('\n').map(r => r.split('|')));
// Besides the major ones, easy mode asks these: big schools and ones many people know from TV or the news. The daily game doesn't.
// It leaves out LESSER_SCHOOLS, which fewer people know; hard mode has them.
const FAMILIAR_SCHOOLS = `Butler University|Creighton University|Marquette University|St. John's University|Xavier University|Providence College|San Diego State University|the University of Memphis|Tulane University
Cornell University|Dartmouth College|the University of Pennsylvania|Brown University|Columbia University|the US Air Force Academy|Appalachian State University|the University of Nevada, Reno
Fresno State|San Jose State University|UC Santa Barbara|UC Irvine|Pepperdine University|Santa Clara University|Colorado State University|Howard University|George Washington University|Florida A&M University|the University of South Florida|Florida Gulf Coast University
Georgia State University|DePaul University|Loyola University Chicago|Northern Illinois University|Ball State University|Wichita State University|Western Kentucky University|Grambling State University|Boston University|Northeastern University|the College of the Holy Cross|the University of Massachusetts Amherst
Jackson State University|the University of Idaho|Montana State University|the University of North Dakota|Seton Hall University|Fordham University|the University at Buffalo|Kent State University|Ohio University|Miami University (Ohio)|the University of Toledo|Temple University|Coastal Carolina University|The Citadel
East Carolina University|UNC Charlotte|Davidson College|Belmont University|Rice University|Texas State University|the University of North Texas|the University of Texas at El Paso (UTEP)|Utah State University|James Madison University|George Mason University|Virginia Commonwealth University (VCU)|the University of Richmond|Marshall University|Central Michigan University`.split(/[|\n]/);
const LESSER_SCHOOLS = /Alaska Fairbanks|Ball State|Belmont|Central Michigan|Citadel|Coastal Carolina|Davidson|East Carolina|Florida Gulf|Fordham|George Mason|Georgia State|Grambling|Holy Cross|Jackson State|Kent State|Loyola|Marshall|Miami University|Montana State|North Dakota$|North Texas|Northern Illinois|Ohio University|Santa Clara|Seton Hall|South Dakota State|South Florida|Texas State|Toledo|UC Irvine|UNC Charlotte|UTEP|Utah State|Virginia Commonwealth|Western Kentucky|at Buffalo|of Idaho|of Richmond|Massachusetts Amherst|New Hampshire/;
