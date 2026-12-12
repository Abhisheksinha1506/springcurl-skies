'use strict';
// AppName, 475MB free disk req), 148MB .cab payload absent, title suggests
// haired kid, stars, hazards, exits.
const DATA = {
  tile: 48,
  player: { w: 30, h: 52, speed: 240, jumpV: -560, g: 1500, coyote: 0.1 },
  levels: [
    { name: 'Sunny Meadow', w: 60, h: 14, seed: 11,
      platforms: [[0,12,60],[0,0,2],[58,0,2],[10,9,5],[20,7,4],[30,9,5],[40,7,4],[50,9,6]],
      stars: [[5,10],[15,8],[25,5],[35,7],[45,5],[55,10]],
      hazards: [['patrol',12,11,'h'],['patrol',35,11,'h']],
      goal: [57,11] },
    { name: 'Twisty Woods', w: 70, h: 15, seed: 23,
      platforms: [[0,13,70],[0,0,2],[68,0,2],[8,10,4],[16,8,4],[26,10,4],[34,7,4],[44,10,4],[52,7,4],[60,10,5]],
      stars: [[4,11],[12,6],[22,8],[30,5],[40,8],[50,5],[58,8],[64,11]],
      hazards: [['patrol',20,12,'h'],['patrol',40,12,'h'],['patrol',55,12,'h'],['spike',30,12]],
      goal: [67,12] },
    { name: 'Starfall Summit', w: 80, h: 16, seed: 37,
      platforms: [[0,14,80],[0,0,2],[78,0,2],[6,11,4],[14,9,4],[24,11,4],[32,8,4],[42,11,4],[50,8,4],[58,11,4],[66,8,4],[72,11,4]],
      stars: [[3,12],[10,7],[20,9],[28,6],[38,9],[46,6],[54,9],[62,6],[70,9],[75,12]],
      hazards: [['patrol',18,13,'h'],['patrol',36,13,'h'],['patrol',50,13,'h'],['patrol',64,13,'h'],['spike',28,13],['spike',58,13]],
      goal: [77,13] },
  ],
  hazardTypes: {
    patrol: { w: 36, h: 26, speed: 70, color: '#e53935' },
    spike:   { w: 40, h: 22, speed: 0, color: '#8d6e63' },
  },
};
if (typeof module !== 'undefined') module.exports = DATA;
