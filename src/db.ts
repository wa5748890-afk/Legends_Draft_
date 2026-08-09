export interface Player {
  id?: string;
  name: string;
  position: string;
  overall: number;
  country?: string;
  year?: number;
}

export interface Team {
  country: string;
  year: number;
  players: Player[];
}

export const teamsDB: Team[] = [
  {
    country: "Portugal", year: 2018,
    players: [ { name: "Ronaldo", position: "LW", overall: 99 }, { name: "B. Silva", position: "CM", overall: 86 }, { name: "Fonte", position: "CB", overall: 81 }, { name: "Patricio", position: "GK", overall: 84 } ]
  },
  {
    country: "Netherlands", year: 2010,
    players: [ { name: "Robben", position: "RW", overall: 92 }, { name: "Sneijder", position: "CM", overall: 93 }, { name: "Heitinga", position: "CB", overall: 84 }, { name: "Stekelenburg", position: "GK", overall: 86 } ]
  },
  {
    country: "Argentina", year: 2022,
    players: [ { name: "Messi", position: "ST", overall: 99 }, { name: "De Paul", position: "CM", overall: 86 }, { name: "Romero", position: "CB", overall: 86 }, { name: "Martinez", position: "GK", overall: 90 } ]
  },
  {
    country: "Italy", year: 2006,
    players: [ { name: "Totti", position: "ST", overall: 89 }, { name: "Pirlo", position: "CM", overall: 92 }, { name: "Cannavaro", position: "CB", overall: 97 }, { name: "Buffon", position: "GK", overall: 95 } ]
  },
  {
    country: "Spain", year: 2010,
    players: [ { name: "Villa", position: "ST", overall: 93 }, { name: "Xavi", position: "CM", overall: 96 }, { name: "Puyol", position: "CB", overall: 90 }, { name: "Casillas", position: "GK", overall: 93 } ]
  },
  {
    country: "France", year: 2006,
    players: [ { name: "Trezeguet", position: "ST", overall: 86 }, { name: "Makelele", position: "CM", overall: 88 }, { name: "Thuram", position: "CB", overall: 88 }, { name: "Barthez", position: "GK", overall: 84 } ]
  },
  {
    country: "Brazil", year: 2002,
    players: [ { name: "Ronaldinho", position: "LW", overall: 94 }, { name: "Ronaldo", position: "ST", overall: 96 }, { name: "Rivaldo", position: "RM", overall: 93 }, { name: "R. Carlos", position: "LB", overall: 92 } ]
  },
  {
    country: "Germany", year: 2014,
    players: [ { name: "Muller", position: "RW", overall: 90 }, { name: "Kroos", position: "CM", overall: 90 }, { name: "Hummels", position: "CB", overall: 88 }, { name: "Neuer", position: "GK", overall: 92 } ]
  },
  {
    country: "England", year: 2018,
    players: [ { name: "Kane", position: "ST", overall: 90 }, { name: "Sterling", position: "RW", overall: 88 }, { name: "Maguire", position: "CB", overall: 85 }, { name: "Pickford", position: "GK", overall: 84 } ]
  },
  {
    country: "Croatia", year: 2018,
    players: [ { name: "Perisic", position: "LM", overall: 86 }, { name: "Modric", position: "CM", overall: 98 }, { name: "Lovren", position: "CB", overall: 82 }, { name: "Subasic", position: "GK", overall: 83 } ]
  },
  {
    country: "Egypt", year: 2018,
    players: [ { name: "Salah", position: "RW", overall: 94 }, { name: "Elneny", position: "CM", overall: 80 }, { name: "Hegazi", position: "CB", overall: 79 }, { name: "El-Shenawy", position: "GK", overall: 82 } ]
  },
  {
    country: "France", year: 2022,
    players: [ { name: "Mbappe", position: "LW", overall: 97 }, { name: "Griezmann", position: "CM", overall: 90 }, { name: "Kounde", position: "RB", overall: 84 }, { name: "Lloris", position: "GK", overall: 88 } ]
  },
  {
    country: "Portugal", year: 2010,
    players: [ { name: "Ronaldo", position: "LW", overall: 94 }, { name: "Deco", position: "CM", overall: 86 }, { name: "Coentrao", position: "LB", overall: 81 }, { name: "Eduardo", position: "GK", overall: 82 } ]
  },
  {
    country: "Mexico", year: 2018,
    players: [ { name: "Lozano", position: "LW", overall: 83 }, { name: "Layun", position: "RM", overall: 81 }, { name: "Alvarez", position: "RB", overall: 79 }, { name: "Ochoa", position: "GK", overall: 85 } ]
  },
  {
    country: "Brazil", year: 2014,
    players: [ { name: "Neymar", position: "LM", overall: 92 }, { name: "Oscar", position: "CM", overall: 85 }, { name: "T. Silva", position: "CB", overall: 89 }, { name: "D. Alves", position: "RB", overall: 86 } ]
  },
  {
    country: "Italy", year: 2002,
    players: [ { name: "Del Piero", position: "LM", overall: 89 }, { name: "Maldini", position: "LB", overall: 94 }, { name: "Zambrotta", position: "RB", overall: 86 }, { name: "Vieri", position: "ST", overall: 88 } ]
  },
  {
    country: "South Korea", year: 2002,
    players: [ { name: "Park", position: "LM", overall: 85 }, { name: "Ahn", position: "ST", overall: 82 }, { name: "Hong", position: "CB", overall: 84 }, { name: "Lee", position: "GK", overall: 78 } ]
  },
  {
    country: "Spain", year: 2024,
    players: [ { name: "Yamal", position: "RW", overall: 88 }, { name: "Rodri", position: "CM", overall: 97 }, { name: "Carvajal", position: "RB", overall: 87 }, { name: "Simon", position: "GK", overall: 86 } ]
  },
  {
    country: "Germany", year: 2024,
    players: [ { name: "Musiala", position: "LM", overall: 90 }, { name: "Wirtz", position: "RM", overall: 89 }, { name: "Rudiger", position: "CB", overall: 89 }, { name: "Kimmich", position: "RB", overall: 88 } ]
  },
  {
    country: "Argentina", year: 2014,
    players: [ { name: "Messi", position: "RW", overall: 98 }, { name: "Di Maria", position: "LM", overall: 88 }, { name: "Mascherano", position: "CB", overall: 87 }, { name: "Zabaleta", position: "RB", overall: 84 } ]
  },
  {
    country: "Uruguay", year: 2010,
    players: [ { name: "Forlan", position: "ST", overall: 90 }, { name: "Suarez", position: "RW", overall: 89 }, { name: "Godin", position: "CB", overall: 88 }, { name: "Muslera", position: "GK", overall: 83 } ]
  },
  {
    country: "Belgium", year: 2018,
    players: [ { name: "Hazard", position: "LW", overall: 94 }, { name: "De Bruyne", position: "CM", overall: 93 }, { name: "Kompany", position: "CB", overall: 89 }, { name: "Courtois", position: "GK", overall: 91 } ]
  },
  {
    country: "Colombia", year: 2014,
    players: [ { name: "James", position: "CM", overall: 88 }, { name: "Cuadrado", position: "RM", overall: 85 }, { name: "Yepes", position: "CB", overall: 82 }, { name: "Ospina", position: "GK", overall: 84 } ]
  },
  {
    country: "Morocco", year: 2022,
    players: [ { name: "Ziyech", position: "RW", overall: 84 }, { name: "Amrabat", position: "CM", overall: 83 }, { name: "Hakimi", position: "RB", overall: 86 }, { name: "Bounou", position: "GK", overall: 85 } ]
  },
  {
    country: "Senegal", year: 2022,
    players: [ { name: "Mane", position: "LW", overall: 89 }, { name: "Gueye", position: "CM", overall: 82 }, { name: "Koulibaly", position: "CB", overall: 86 }, { name: "Mendy", position: "GK", overall: 85 } ]
  },
  {
    country: "Japan", year: 2022,
    players: [ { name: "Mitoma", position: "LM", overall: 83 }, { name: "Endo", position: "CM", overall: 81 }, { name: "Tomiyasu", position: "CB", overall: 82 }, { name: "Gonda", position: "GK", overall: 78 } ]
  },
  {
    country: "USA", year: 2014,
    players: [ { name: "Dempsey", position: "ST", overall: 83 }, { name: "Bradley", position: "CM", overall: 81 }, { name: "Besler", position: "CB", overall: 77 }, { name: "Howard", position: "GK", overall: 84 } ]
  },
  {
    country: "Chile", year: 2014,
    players: [ { name: "Sanchez", position: "LW", overall: 88 }, { name: "Vidal", position: "CM", overall: 87 }, { name: "Medel", position: "CB", overall: 83 }, { name: "Bravo", position: "GK", overall: 84 } ]
  },
  {
    country: "Nigeria", year: 1998,
    players: [ { name: "Okocha", position: "CM", overall: 86 }, { name: "Kanu", position: "ST", overall: 85 }, { name: "West", position: "CB", overall: 82 }, { name: "Rufai", position: "GK", overall: 78 } ]
  },
  {
    country: "Cameroon", year: 1990,
    players: [ { name: "Milla", position: "ST", overall: 88 }, { name: "M'Boma", position: "LW", overall: 82 }, { name: "Kunde", position: "CB", overall: 81 }, { name: "N'Kono", position: "GK", overall: 84 } ]
  },
  {
    country: "Brazil", year: 1970,
    players: [ { name: "Pele", position: "ST", overall: 99 }, { name: "Jairzinho", position: "RW", overall: 94 }, { name: "Rivelino", position: "LM", overall: 93 }, { name: "C. Alberto", position: "RB", overall: 92 } ]
  },
  {
    country: "Argentina", year: 1986,
    players: [ { name: "Maradona", position: "CM", overall: 99 }, { name: "Valdano", position: "ST", overall: 88 }, { name: "Ruggeri", position: "CB", overall: 87 }, { name: "Pumpido", position: "GK", overall: 82 } ]
  },
  {
    country: "Netherlands", year: 1974,
    players: [ { name: "Cruyff", position: "ST", overall: 98 }, { name: "Neeskens", position: "CM", overall: 92 }, { name: "Krol", position: "CB", overall: 90 }, { name: "Jongbloed", position: "GK", overall: 83 } ]
  },
  {
    country: "France", year: 1998,
    players: [ { name: "Zidane", position: "CM", overall: 96 }, { name: "Henry", position: "LW", overall: 92 }, { name: "Desailly", position: "CB", overall: 91 }, { name: "Barthez", position: "GK", overall: 88 } ]
  },
  {
    country: "Italy", year: 1982,
    players: [ { name: "Rossi", position: "ST", overall: 92 }, { name: "Tardelli", position: "CM", overall: 89 }, { name: "Scirea", position: "CB", overall: 93 }, { name: "Zoff", position: "GK", overall: 91 } ]
  }
];
