// Pictures shown in the game. They load from Wikimedia Commons, and only their paths and credits are kept here.
// A path is the file's folder and name on Commons, as in its address there.
const FLAGS = {
  AL: '5/5c/Flag_of_Alabama.svg', AK: 'e/e6/Flag_of_Alaska.svg', AZ: '9/9d/Flag_of_Arizona.svg',
  AR: '9/9d/Flag_of_Arkansas.svg', CA: '0/01/Flag_of_California.svg', CO: '4/46/Flag_of_Colorado.svg',
  CT: '9/96/Flag_of_Connecticut.svg', DE: 'c/c6/Flag_of_Delaware.svg', FL: 'f/f7/Flag_of_Florida.svg',
  GA: '0/08/Flag_of_the_State_of_Georgia.svg', HI: 'e/ef/Flag_of_Hawaii.svg', ID: 'a/a4/Flag_of_Idaho.svg',
  IL: '0/01/Flag_of_Illinois.svg', IN: 'a/ac/Flag_of_Indiana.svg', IA: 'a/aa/Flag_of_Iowa.svg',
  KS: 'd/da/Flag_of_Kansas.svg', KY: '8/8d/Flag_of_Kentucky.svg', LA: 'e/e0/Flag_of_Louisiana.svg',
  ME: '3/35/Flag_of_Maine.svg', MD: 'a/a0/Flag_of_Maryland.svg', MA: 'f/f2/Flag_of_Massachusetts.svg',
  MI: 'b/b5/Flag_of_Michigan.svg', MN: 'b/b9/Flag_of_Minnesota.svg', MS: '4/42/Flag_of_Mississippi.svg',
  MO: '5/5a/Flag_of_Missouri.svg', MT: 'c/cb/Flag_of_Montana.svg', NE: '4/4d/Flag_of_Nebraska.svg',
  NV: 'f/f1/Flag_of_Nevada.svg', NH: '2/28/Flag_of_New_Hampshire.svg', NJ: '9/92/Flag_of_New_Jersey.svg',
  NM: 'c/c3/Flag_of_New_Mexico.svg', NY: '1/1a/Flag_of_New_York.svg', NC: 'b/bb/Flag_of_North_Carolina.svg',
  ND: 'e/ee/Flag_of_North_Dakota.svg', OH: '4/4c/Flag_of_Ohio.svg', OK: '6/6e/Flag_of_Oklahoma.svg',
  OR: 'b/b9/Flag_of_Oregon.svg', PA: 'f/f7/Flag_of_Pennsylvania.svg', RI: 'f/f3/Flag_of_Rhode_Island.svg',
  SC: '6/69/Flag_of_South_Carolina.svg', SD: '1/1a/Flag_of_South_Dakota.svg', TN: '9/9e/Flag_of_Tennessee.svg',
  TX: 'f/f7/Flag_of_Texas.svg', UT: 'f/f6/Flag_of_Utah.svg', VT: '4/49/Flag_of_Vermont.svg',
  VA: '4/47/Flag_of_Virginia.svg', WA: '5/54/Flag_of_Washington.svg', WV: '2/22/Flag_of_West_Virginia.svg',
  WI: '2/22/Flag_of_Wisconsin.svg', WY: 'b/bc/Flag_of_Wyoming.svg'
};
// Flags with the state's name in big letters, which are too easy for the quick questions.
const NAMED_FLAGS = 'AR CA ID IL IN IA KS KY MT NV ND NH OK OR SD WI WV'.split(' ');
// Photos for Learn cards, by the card's headline: [path, credit].
const PHOTOS = {};
