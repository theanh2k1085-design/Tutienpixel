window.TT = window.TT || {};

TT.CONFIG = {
  VIEW_W: 480,
  VIEW_H: 270,
  MAP_W: 1600,
  MAP_H: 1000,
  TILE: 16,
  PLAYER_SPEED: 108,
  DASH_SPEED: 360,
  DASH_TIME: 0.18,
  DASH_CD: 0.9,
  ATTACK_CD: 0.38,
  ATTACK_RANGE: 28,
  ATTACK_ARC: Math.PI * 0.62,
  MP_REGEN: 4,
  MAX_ENEMIES: 14,
};

TT.REALMS = [
  { name: 'Phàm Nhân', exp: 30 },
  { name: 'Luyện Khí', exp: 60 },
  { name: 'Trúc Cơ', exp: 120 },
  { name: 'Kim Đan', exp: 220 },
  { name: 'Nguyên Anh', exp: 380 },
  { name: 'Hóa Thần', exp: Infinity },
];

TT.SKILLS = [
  { id: 'van_kiem', name: 'Vạn Kiếm Quy Tông', key: '1', mp: 10, cooldown: 0.7 },
  { id: 'hoa_cau', name: 'Hỏa Cầu Thuật', key: '2', mp: 20, cooldown: 2.5 },
  { id: 'kim_chung', name: 'Kim Chung Tráo', key: '3', mp: 15, cooldown: 9 },
  { id: 'loi_phat', name: 'Lôi Phạt', key: '4', mp: 25, cooldown: 5 },
];

TT.ENEMY_TYPES = {
  wolf: {
    name: 'Yêu Lang', hp: 30, speed: 56, radius: 7, damage: 8, exp: 10,
    behavior: 'chase', attackRange: 17, attackCd: 1.2, aggro: 170,
  },
  snake: {
    name: 'Độc Xà', hp: 20, speed: 82, radius: 5, damage: 5, exp: 8,
    behavior: 'chase', attackRange: 13, attackCd: 0.9, aggro: 190, zigzag: true,
  },
  wisp: {
    name: 'Hỏa Linh', hp: 25, speed: 46, radius: 6, damage: 10, exp: 12,
    behavior: 'ranged', attackRange: 150, keepDistance: 85, attackCd: 2, aggro: 200,
  },
  elite: {
    name: 'Hắc Phong Yêu Vương', hp: 260, speed: 62, radius: 12, damage: 16, exp: 150,
    behavior: 'elite', attackRange: 26, attackCd: 1.6, aggro: 260,
  },
};

TT.COLORS = {
  hp: '#c94f4f',
  hpBg: '#3a1c1c',
  mp: '#4f7fc9',
  mpBg: '#1c2438',
  exp: '#d8b44a',
  expBg: '#38301c',
  text: '#e8e4d8',
  gold: '#e8c86a',
  jade: '#7fc8a0',
  danger: '#e05a4f',
};
