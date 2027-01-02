// A region has ten continuous passes. Only the strips around the camera stay resident.
const provinces = [
  'Willowbrook',
  'Jade Inlet',
  'Golden Highlands',
  'Cinderwood',
  'Frostmoon Pass',
  'Skyward Peaks',
];
const bosses = [
  'Aoi of the Weir',
  'The Tide Reader',
  'Lady of Tall Grass',
  'The Lacquer Warden',
  'White Antler',
  'Keeper of the Last Wind',
];
const titles = [
  'The Bell in the Snow|Mill of Moths|Yew Steps|The Glass Warren|Kettle Row|The Ropewalk|Court of Offerings|Night Ferry|Cathedral of Ash|The Weir',
  'Salt Stair|Hull of the Swan|Windlass Hall|Field of Oars|The Flooded Crypt|Shell Market|Grave of Sails|The Throat|Pearl Gate|High Water',
  'The Watchfire|Hundred Roofs|Milk Hollow|Fox Teeth|Flags of the Lost|Swallow Rock|Black Plum|Steps of the Blind|The Wind Orchard|Court of Grass',
  'Kiln Road|The Third Hand|Charred Scribes|The Copper Mine|Smokehouse|Orphans’ Choir|Red Library|Pyre Bridge|The Firing Line|The Glaze',
  'Grave of Summer|Salt Mirror|The Lost Class|Winter Teeth|Hollow Stars|Knife Forest|The Petitioners|The Last Stove|The Witness Tree|White Tribunal',
  'The Long Climb|Singing Fault|Seven Towers|The Fallen Belfry|The Narrow Sky|Hush|The Bellfoundry|Steps of Rain|Dawn Reservoir|The Winter Court',
].map((s) => s.split('|'));
// pines, frozen galleries, sanctuaries, village, red grove, exposed ridges
const worlds = ['0311340252', '5130145112', '5302543142', '4341314252', '0111543022', '5152152422'];
const routeTypes = ['DNOIFTSHQB', 'CTDLOSINHB', 'FTIDSQHCOB', 'SOLHNCIDTB', 'NFDCSOTIHB', 'ITQHOCLSNB'];
