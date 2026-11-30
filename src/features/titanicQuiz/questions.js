// Titanic facts, pitched at ages 7-9. `options[0]` is always the right answer here;
// the slice shuffles the options each round.
export const QUESTIONS = [
  {
    id: "year",
    text: "In which year did the Titanic sail on her first voyage?",
    options: ["1912", "1888", "1935", "1960"],
    fact: "Titanic left Southampton on 10 April 1912. It was her very first trip, called a maiden voyage.",
  },
  {
    id: "built",
    text: "In which city was the Titanic built?",
    options: ["Belfast", "London", "New York", "Paris"],
    fact: "Titanic was built at the Harland and Wolff shipyard in Belfast, Northern Ireland. It took about three years.",
  },
  {
    id: "leaving",
    text: "Which English port did the Titanic set sail from?",
    options: ["Southampton", "Liverpool", "Dover", "Plymouth"],
    fact: "She sailed from Southampton, then stopped in Cherbourg (France) and Queenstown (Ireland) to pick up more passengers.",
  },
  {
    id: "destination",
    text: "Which city was the Titanic sailing to?",
    options: ["New York", "Sydney", "Rio de Janeiro", "Cape Town"],
    fact: "She was heading across the Atlantic Ocean to New York City, in the United States.",
  },
  {
    id: "funnels",
    text: "How many funnels did the Titanic have?",
    options: ["4", "2", "3", "6"],
    fact: "Titanic had four funnels, but only three belonged to the engines. The fourth was a dummy that helped with ventilation and made the ship look more powerful!",
  },
  {
    id: "captain",
    text: "Who was the captain of the Titanic?",
    options: ["Edward Smith", "James Cook", "Jack Sparrow", "Henry Morgan"],
    fact: "Captain Edward John Smith was one of the most experienced captains of his time. Titanic was meant to be his last voyage before retiring.",
  },
  {
    id: "iceberg",
    text: "What did the Titanic hit that made her sink?",
    options: ["An iceberg", "A rock", "Another ship", "A whale"],
    fact: "She struck an iceberg in the North Atlantic late on the night of 14 April 1912, and sank in the early hours of 15 April.",
  },
  {
    id: "rescue",
    text: "Which ship rushed to rescue the survivors?",
    options: ["Carpathia", "Olympic", "Queen Mary", "Mayflower"],
    fact: "The RMS Carpathia raced through icy waters to reach the lifeboats and picked up about 700 survivors.",
  },
  {
    id: "length",
    text: "About how long was the Titanic?",
    options: [
      "Longer than 2 football pitches",
      "As long as a bus",
      "About 1 football pitch",
      "As long as a swimming pool",
    ],
    fact: "She was about 269 metres long (882 feet). When she was built, she was the biggest moving object ever made by people!",
  },
  {
    id: "classes",
    text: "How many classes of passenger did the Titanic have?",
    options: ["3", "1", "5", "10"],
    fact: "There were first, second and third class. First class had fancy cabins, a swimming pool, a gym and a grand staircase under a glass dome.",
  },
  {
    id: "sister",
    text: "What was the name of the Titanic's sister ship?",
    options: ["Olympic", "Poseidon", "Victory", "Endeavour"],
    fact: "Olympic was built first and had a long, successful career. A third sister, Britannic, was built later.",
  },
  {
    id: "lifeboats",
    text: "How many lifeboats did the Titanic carry?",
    options: ["20", "60", "5", "100"],
    fact: "Titanic had 20 lifeboats, which was more than the rules of the time asked for. But there still weren't enough seats for everyone on board. After Titanic, new laws said ships must carry enough lifeboats for everybody.",
  },
  {
    id: "signal",
    text: "How did the Titanic call for help?",
    options: [
      "Wireless Morse code",
      "A mobile phone",
      "Carrier pigeon",
      "A loud trumpet",
    ],
    fact: "The wireless operators tapped out Morse code, including the distress signals CQD and SOS, which other ships could hear.",
  },
  {
    id: "fuel",
    text: "What did the Titanic burn to power her engines?",
    options: ["Coal", "Petrol", "Wood", "Gas bottles"],
    fact: "Stokers shovelled coal into huge furnaces all day and night. The ship burned hundreds of tonnes of coal every day!",
  },
  {
    id: "wreck",
    text: "In which year was the wreck of the Titanic finally found?",
    options: ["1985", "1913", "1950", "2010"],
    fact: "Explorer Robert Ballard found the wreck in 1985. It lies on the seabed about 3.8 kilometres (2.4 miles) below the surface of the Atlantic.",
  },
];
