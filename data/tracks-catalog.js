/* Side B — Curated Offline Starter Track Catalog (63 real tracks across 9 genres)
 * Zero invented Spotify URIs. All links resolve to real URL-encoded Spotify search queries
 * unless the user supplies a verified Spotify track URL or resolves via BYO-PKCE.
 */
window.SIDE_B_TRACKS = [
  /* Ambient (7) */
  { artist: 'Brian Eno', title: '1/1', year: 1978, genre: 'Ambient', region: 'UK', energy: 1, depth: 1, durationSec: 1001, sourceHint: 'Catalog' },
  { artist: 'Aphex Twin', title: '#3', year: 1994, genre: 'Ambient', region: 'UK', energy: 1, depth: 2, durationSec: 464, sourceHint: 'Catalog' },
  { artist: 'Hiroshi Yoshimura', title: 'Green', year: 1986, genre: 'Ambient', region: 'JP', energy: 1, depth: 3, durationSec: 325, sourceHint: 'Catalog' },
  { artist: 'Stars of the Lid', title: 'Requiem for Dying Mothers, Pt. 2', year: 2001, genre: 'Ambient', region: 'US', energy: 1, depth: 3, durationSec: 446, sourceHint: 'Catalog' },
  { artist: 'Midori Takada', title: 'Mr. Henri Rousseau’s Dream', year: 1983, genre: 'Ambient', region: 'JP', energy: 2, depth: 4, durationSec: 410, sourceHint: 'Catalog' },
  { artist: 'Susumu Yokota', title: 'Gekkoh', year: 1999, genre: 'Ambient', region: 'JP', energy: 2, depth: 4, durationSec: 252, sourceHint: 'Catalog' },
  { artist: 'Gigi Masin', title: 'Clouds', year: 1986, genre: 'Ambient', region: 'IT', energy: 1, depth: 5, durationSec: 342, sourceHint: 'Catalog' },

  /* Global (7) */
  { artist: 'Buena Vista Social Club', title: 'Chan Chan', year: 1997, genre: 'Global', region: 'CU', energy: 3, depth: 1, durationSec: 256, sourceHint: 'Catalog' },
  { artist: 'Fela Kuti', title: 'Zombie', year: 1976, genre: 'Global', region: 'NG', energy: 5, depth: 2, durationSec: 745, sourceHint: 'Catalog' },
  { artist: 'Mulatu Astatke', title: 'Tezeta', year: 1972, genre: 'Global', region: 'ET', energy: 2, depth: 3, durationSec: 396, sourceHint: 'Catalog' },
  { artist: 'Tinariwen', title: 'Sastanàqqàm', year: 2017, genre: 'Global', region: 'ML', energy: 3, depth: 3, durationSec: 204, sourceHint: 'Catalog' },
  { artist: 'Os Mutantes', title: 'A Minha Menina', year: 1968, genre: 'Global', region: 'BR', energy: 4, depth: 3, durationSec: 282, sourceHint: 'Catalog' },
  { artist: 'Francis Bebey', title: 'Coffee Cola Song', year: 1976, genre: 'Global', region: 'CM', energy: 3, depth: 4, durationSec: 348, sourceHint: 'Catalog' },
  { artist: 'Hailu Mergia', title: 'Wede Harer Guzo', year: 1978, genre: 'Global', region: 'ET', energy: 3, depth: 5, durationSec: 280, sourceHint: 'Catalog' },

  /* Jazz (7) */
  { artist: 'Miles Davis', title: 'Blue in Green', year: 1959, genre: 'Jazz', region: 'US', energy: 1, depth: 1, durationSec: 327, sourceHint: 'Catalog' },
  { artist: 'John Coltrane', title: 'Naima', year: 1960, genre: 'Jazz', region: 'US', energy: 1, depth: 2, durationSec: 261, sourceHint: 'Catalog' },
  { artist: 'Herbie Hancock', title: 'Chameleon', year: 1973, genre: 'Jazz', region: 'US', energy: 4, depth: 1, durationSec: 941, sourceHint: 'Catalog' },
  { artist: 'Pharoah Sanders', title: 'The Creator Has a Master Plan', year: 1969, genre: 'Jazz', region: 'US', energy: 3, depth: 3, durationSec: 1956, sourceHint: 'Catalog' },
  { artist: 'Alice Coltrane', title: 'Journey in Satchidananda', year: 1971, genre: 'Jazz', region: 'US', energy: 2, depth: 3, durationSec: 398, sourceHint: 'Catalog' },
  { artist: 'Ryo Fukui', title: 'Early Summer', year: 1976, genre: 'Jazz', region: 'JP', energy: 4, depth: 4, durationSec: 634, sourceHint: 'Catalog' },
  { artist: 'Yussef Lateef', title: 'Love Theme from Spartacus', year: 1961, genre: 'Jazz', region: 'US', energy: 2, depth: 5, durationSec: 252, sourceHint: 'Catalog' },

  /* Post-Punk (7) */
  { artist: 'Joy Division', title: 'Transmission', year: 1979, genre: 'Post-Punk', region: 'UK', energy: 4, depth: 1, durationSec: 216, sourceHint: 'Catalog' },
  { artist: 'Talking Heads', title: 'This Must Be the Place', year: 1983, genre: 'Post-Punk', region: 'US', energy: 3, depth: 1, durationSec: 296, sourceHint: 'Catalog' },
  { artist: 'The Cure', title: 'A Forest', year: 1980, genre: 'Post-Punk', region: 'UK', energy: 4, depth: 2, durationSec: 355, sourceHint: 'Catalog' },
  { artist: 'Wire', title: 'Outdoor Miner', year: 1978, genre: 'Post-Punk', region: 'UK', energy: 4, depth: 3, durationSec: 105, sourceHint: 'Catalog' },
  { artist: 'Gang of Four', title: 'Damaged Goods', year: 1978, genre: 'Post-Punk', region: 'UK', energy: 5, depth: 3, durationSec: 207, sourceHint: 'Catalog' },
  { artist: 'Molchat Doma', title: 'Sudno', year: 2018, genre: 'Post-Punk', region: 'BY', energy: 3, depth: 4, durationSec: 141, sourceHint: 'Catalog' },
  { artist: 'The Chameleons', title: 'Swamp Thing', year: 1986, genre: 'Post-Punk', region: 'UK', energy: 4, depth: 5, durationSec: 363, sourceHint: 'Catalog' },

  /* Dub (7) */
  { artist: 'King Tubby', title: 'King Tubby Meets Rockers Uptown', year: 1976, genre: 'Dub', region: 'JM', energy: 3, depth: 2, durationSec: 152, sourceHint: 'Catalog' },
  { artist: 'Scientist', title: 'Dance of the Vampires', year: 1981, genre: 'Dub', region: 'JM', energy: 3, depth: 3, durationSec: 224, sourceHint: 'Catalog' },
  { artist: 'Lee Scratch Perry', title: 'Disco Devil', year: 1977, genre: 'Dub', region: 'JM', energy: 4, depth: 2, durationSec: 472, sourceHint: 'Catalog' },
  { artist: 'Rhythm & Sound', title: 'King in My Empire', year: 2001, genre: 'Dub', region: 'DE', energy: 2, depth: 4, durationSec: 382, sourceHint: 'Catalog' },
  { artist: 'Basic Channel', title: 'Phylyps Trak', year: 1993, genre: 'Dub', region: 'DE', energy: 3, depth: 5, durationSec: 528, sourceHint: 'Catalog' },
  { artist: 'Augustus Pablo', title: 'Java', year: 1971, genre: 'Dub', region: 'JM', energy: 2, depth: 3, durationSec: 171, sourceHint: 'Catalog' },
  { artist: 'The Orb', title: 'Little Fluffy Clouds', year: 1990, genre: 'Dub', region: 'UK', energy: 3, depth: 2, durationSec: 267, sourceHint: 'Catalog' },

  /* City Pop (7) */
  { artist: 'Tatsuro Yamashita', title: 'Sparkle', year: 1982, genre: 'City Pop', region: 'JP', energy: 5, depth: 2, durationSec: 253, sourceHint: 'Catalog' },
  { artist: 'Mariya Takeuchi', title: 'Plastic Love', year: 1984, genre: 'City Pop', region: 'JP', energy: 4, depth: 1, durationSec: 291, sourceHint: 'Catalog' },
  { artist: 'Anri', title: 'Last Summer Whisper', year: 1982, genre: 'City Pop', region: 'JP', energy: 2, depth: 3, durationSec: 300, sourceHint: 'Catalog' },
  { artist: 'Miki Matsubara', title: 'Mayonaka no Door', year: 1979, genre: 'City Pop', region: 'JP', energy: 4, depth: 2, durationSec: 312, sourceHint: 'Catalog' },
  { artist: 'Taeko Onuki', title: '4:00 A.M.', year: 1978, genre: 'City Pop', region: 'JP', energy: 2, depth: 3, durationSec: 335, sourceHint: 'Catalog' },
  { artist: 'Junko Ohashi', title: 'Telephone Number', year: 1984, genre: 'City Pop', region: 'JP', energy: 4, depth: 4, durationSec: 255, sourceHint: 'Catalog' },
  { artist: 'Makoto Matsushita', title: 'First Light', year: 1981, genre: 'City Pop', region: 'JP', energy: 3, depth: 5, durationSec: 303, sourceHint: 'Catalog' },

  /* Electronic (7) */
  { artist: 'Boards of Canada', title: 'Roygbiv', year: 1998, genre: 'Electronic', region: 'UK', energy: 2, depth: 2, durationSec: 151, sourceHint: 'Catalog' },
  { artist: 'Four Tet', title: 'She Moves She', year: 2003, genre: 'Electronic', region: 'UK', energy: 3, depth: 2, durationSec: 279, sourceHint: 'Catalog' },
  { artist: 'Kraftwerk', title: 'Computer Love', year: 1981, genre: 'Electronic', region: 'DE', energy: 3, depth: 1, durationSec: 435, sourceHint: 'Catalog' },
  { artist: 'Burial', title: 'Archangel', year: 2007, genre: 'Electronic', region: 'UK', energy: 3, depth: 2, durationSec: 238, sourceHint: 'Catalog' },
  { artist: 'Drexciya', title: 'Wavejumper', year: 1995, genre: 'Electronic', region: 'US', energy: 5, depth: 4, durationSec: 326, sourceHint: 'Catalog' },
  { artist: 'Autechre', title: 'Bike', year: 1993, genre: 'Electronic', region: 'UK', energy: 3, depth: 4, durationSec: 477, sourceHint: 'Catalog' },
  { artist: 'Kaitlyn Aurelia Smith', title: 'Arthropoda', year: 2016, genre: 'Electronic', region: 'US', energy: 3, depth: 5, durationSec: 266, sourceHint: 'Catalog' },

  /* Soul (7) */
  { artist: 'Marvin Gaye', title: 'What’s Going On', year: 1971, genre: 'Soul', region: 'US', energy: 3, depth: 1, durationSec: 233, sourceHint: 'Catalog' },
  { artist: 'Curtis Mayfield', title: 'Move On Up', year: 1970, genre: 'Soul', region: 'US', energy: 5, depth: 1, durationSec: 530, sourceHint: 'Catalog' },
  { artist: 'Bill Withers', title: 'Lovely Day', year: 1977, genre: 'Soul', region: 'US', energy: 3, depth: 1, durationSec: 255, sourceHint: 'Catalog' },
  { artist: 'Shuggie Otis', title: 'Strawberry Letter 23', year: 1971, genre: 'Soul', region: 'US', energy: 2, depth: 3, durationSec: 237, sourceHint: 'Catalog' },
  { artist: 'Roy Ayers', title: 'Everybody Loves the Sunshine', year: 1976, genre: 'Soul', region: 'US', energy: 2, depth: 2, durationSec: 240, sourceHint: 'Catalog' },
  { artist: 'Cymande', title: 'Bra', year: 1972, genre: 'Soul', region: 'UK', energy: 4, depth: 4, durationSec: 307, sourceHint: 'Catalog' },
  { artist: 'Weldon Irvine', title: 'We Gettin’ Down', year: 1975, genre: 'Soul', region: 'US', energy: 3, depth: 5, durationSec: 342, sourceHint: 'Catalog' },

  /* Indie (7) */
  { artist: 'Khruangbin', title: 'White Gloves', year: 2015, genre: 'Indie', region: 'US', energy: 2, depth: 1, durationSec: 218, sourceHint: 'Catalog' },
  { artist: 'Cocteau Twins', title: 'Heaven or Las Vegas', year: 1990, genre: 'Indie', region: 'UK', energy: 3, depth: 2, durationSec: 298, sourceHint: 'Catalog' },
  { artist: 'Stereolab', title: 'French Disko', year: 1993, genre: 'Indie', region: 'UK', energy: 4, depth: 3, durationSec: 212, sourceHint: 'Catalog' },
  { artist: 'Yo La Tengo', title: 'Autumn Sweater', year: 1997, genre: 'Indie', region: 'US', energy: 2, depth: 2, durationSec: 317, sourceHint: 'Catalog' },
  { artist: 'Men I Trust', title: 'Show Me How', year: 2018, genre: 'Indie', region: 'CA', energy: 2, depth: 2, durationSec: 215, sourceHint: 'Catalog' },
  { artist: 'Broadcast', title: 'Come On Let’s Go', year: 2000, genre: 'Indie', region: 'UK', energy: 3, depth: 4, durationSec: 197, sourceHint: 'Catalog' },
  { artist: 'Fishmans', title: 'Night Cruising', year: 1996, genre: 'Indie', region: 'JP', energy: 2, depth: 5, durationSec: 363, sourceHint: 'Catalog' }
];
