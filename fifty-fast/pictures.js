// The state flags are in flags/, named by state. They were made from the public domain drawings on Wikimedia Commons
// ("Flag of <state>.svg"; Mississippi's is free to use, by its designers), at 500 pixels wide.
// Browsers keep a flag they have seen, so give a changed flag a new file name.
// Flags with the state's name in big letters, which are too easy for the quick questions.
const NAMED_FLAGS = 'AR CA ID IL IN IA KS KY MT NV ND NH OK OR SD WI WV'.split(' ');
// Photos for the Learn cards, in photos/ as <key>.webp: [what it shows, who made it, licence, file name on Wikimedia Commons].
// Each was cropped, shrunk and turned black and white. The credit has to stay on the page wherever a photo is shown.
const PHOTOS = {
  'missouri': ['The Missouri in Montana', 'Lankyrider', 'CC BY-SA 4.0', 'Scene by the Missouri River, Montana, 1991.jpg'],
  'mississippi': ['Where the Mississippi begins, at Lake Itasca', 'Crown Star Images', 'CC BY 2.0', 'Mississippi Headwaters, Lake Itasca.jpg'],
  'pittsburgh': ['The Point in Pittsburgh, where the Ohio begins', 'Matt Joseph', 'CC BY-SA 4.0', '2019-12-28 - Point State Park in Pittsburgh PA US.jpg'],
  'rio-grande': ['Santa Elena Canyon, on the Rio Grande', 'Tycho Moon', 'CC BY-SA 2.0', 'Santa Elena HDR.jpg'],
  'horseshoe-bend': ['Horseshoe Bend, just upstream of the Grand Canyon', 'Luca Galuzzi', 'CC BY-SA 2.5', 'USA 10187 Horseshoe Bend Luca Galuzzi 2007.jpg'],
  'columbia': ['The Columbia River Gorge', 'Mattsjc', 'CC BY 4.0', 'The Columbia River Gorge from Dog Mountain.jpg'],
  'yukon': ['The Yukon from the air', 'Ryan Toohey', 'Public domain', 'The Yukon River, Alaska.jpg'],
  'lake-michigan': ['Lake Michigan at Indiana Dunes', 'Indianadunes', 'CC BY 4.0', 'Indiana Dunes and Lake Michigan.jpg'],
  'great-salt-lake': ['The shore of the Great Salt Lake', 'Acroterion', 'CC BY-SA 4.0', 'Great Salt Lake UT1.jpg'],
  'crater-lake': ['Crater Lake from the rim', 'King of Hearts', 'CC BY-SA 4.0', 'Crater Lake October 2019 005.jpg'],
  'denali': ['Denali', 'Nic McPhee', 'CC BY-SA 2.0', 'Mount McKinley Alaska.jpg'],
  'badwater': ['Salt flats at Badwater Basin', 'Tuxyso', 'CC BY-SA 3.0', 'Death Valley Bad Water Basin 02 2013.jpg'],
  'newport': ['The Elms, a mansion in Newport, Rhode Island', 'Marco Almbauer', 'CC0', 'The Elms - Rhode Island.jpg'],
  'portland-head': ['Portland Head Light, Maine', 'Derek Ramsey', 'CC BY-SA 4.0', 'Portland Head Lighthouse Ocean Horizontal.JPG'],
  'four-corners': ['The marker where the four states meet', 'Christian David', 'CC BY-SA 4.0', 'Bureau of Land Management survey marker at the Four Corners Monument, Navajo Nation.jpg'],
  'ka-lae': ['Ka Lae, Hawaii', 'Ken Lund', 'CC BY-SA 2.0', 'Ka Lae (South Point), Hawaii (4529568732).jpg'],
  'santa-fe': ['The New Mexico State Capitol in Santa Fe', 'F McGady', 'CC BY 4.0', 'New Mexico State Capitol 2.jpg'],
  'yellowstone': ['Grand Prismatic Spring, Yellowstone', 'Carsten Steger', 'CC BY-SA 4.0', 'Aerial image of Grand Prismatic Spring (view from the south).jpg'],
  'smokies': ['A meadow in the Smoky Mountains', 'Rhododendrites', 'CC BY-SA 4.0', 'Meadow in the Smoky Mountains (41923p).jpg'],
  'grand-canyon': ['The Grand Canyon', 'Luca Galuzzi', 'CC BY-SA 2.5', 'USA 09847 Grand Canyon Luca Galuzzi 2007.jpg'],
  'yosemite': ['Yosemite Valley from Tunnel View', 'Diliff', 'CC BY-SA 3.0', 'Tunnel View, Yosemite Valley, Yosemite NP - Diliff.jpg'],
  'zion': ['Zion Canyon', 'Óðinn', 'CC BY-SA 2.5 ca', 'Overlook trail view - Zion Canyon.jpg'],
  'mammoth-cave': ['The Rotunda in Mammoth Cave', 'Willis Thomas Lee, USGS', 'Public domain', 'Mammoth Cave Rotunda (USGS Lwt02830).jpg'],
  'everglades': ['A pond in the Everglades', 'Daniel Kraft', 'CC BY-SA 3.0', 'Everglades Anhinga Trail Pond.jpg'],
  'mauna-loa': ['Mauna Loa erupting in 2022', 'M. Patrick, USGS', 'Public domain', 'Fissure 3 of the 2022 Mauna Loa eruption closeup.jpg'],
  'acadia': ['Acadia National Park', 'Plh1234us', 'CC BY-SA 3.0', 'Acadia National Park 02.JPG'],
  'zabriskie': ['Zabriskie Point, Death Valley', 'King of Hearts', 'CC BY-SA 3.0', 'Zabriskie Point Death Valley December 2013 002.jpg'],
  'independence-hall': ['Independence Hall in Philadelphia, where the Constitution was signed', 'Mys 721tx', 'CC BY-SA 3.0', 'Exterior of the Independence Hall, Aug 2019.jpg'],
  'alamo': ['The Alamo in San Antonio, Texas', 'Daniel Schwen', 'CC BY-SA 4.0', 'Alamo pano.jpg'],
  'oregon-trail': ['Settlers on the Oregon Trail, painted by Albert Bierstadt', '', 'Public domain', 'Albert Bierstadt - Emigrants Crossing the Plains (1867).jpg'],
  'treaty': ['The treaty that ended the war', 'National Archives', 'Public domain', 'Treaty of Guadalupe Hidalgo, Page 3 (5390452196).jpg'],
  'fort-sumter': ['Fort Sumter, South Carolina, on an old postcard', '', 'Public domain', 'Charleston Harbor - Fort Sumter 01.jpg'],
  'harpers-ferry': ['Harpers Ferry, West Virginia', 'National Park Service', 'Public domain', 'Harpers Ferry National Historical Park HAFE0010.jpg'],
  'alaska-check': ['The $7.2 million payment for Alaska', 'National Archives', 'Public domain', 'Alaska Purchase (hi-res).jpg'],
  'diamond-head': ['Diamond Head and Honolulu, Hawaii', 'Forest and Kim Starr', 'CC BY 3.0 us', 'Starr-130718-2724-aerial view-Diamond Head-Honolulu-Oahu (24925125850).jpg'],
  'route-66': ['A Route 66 sign in Arizona', 'Fabio Pozzato', 'CC BY-SA 2.0', 'Route 66 road signal.JPG'],
  'i-90': ['Interstate 90 at Snoqualmie Pass, Washington', 'Ron Clausen', 'CC BY-SA 4.0', 'Interstate 90 at Snoqualmie Pass.jpg'],
  'katahdin': ['Mount Katahdin, Maine', 'Fredlyfish4', 'CC BY-SA 4.0', 'Mount Katahdin - panoramio (2).jpg']
};
