import { type JSX, useEffect, useState } from "react";

type FoodKind =
  | "bagel"
  | "bakedPie"
  | "burrito"
  | "cheesePockets"
  | "friedPockets"
  | "protein";

type HouseDonation = {
  [Kind in FoodKind as `${Kind}Amount`]: number;
} & {
  visited: boolean;
};

type HouseNumber = number;
type TotalAlms = {
  [Kind in FoodKind as `${Kind}Total`]: number;
};

function hasDonation() {
  const rand1 = Math.random();
  const rand2 = Math.random();
  const rand3 = Math.random();
  const rand4 = Math.random();
  return rand1 < rand2 ? rand3 < rand4 : rand3 > rand4;
}

function receiveDonation(foodKind: FoodKind): number {
  const FOODKIND_PRIMES_TABLE: Record<FoodKind, number[]> = {
    bagel: [1],
    bakedPie: [1],
    burrito: [1],
    cheesePockets: [1],
    friedPockets: [1],
    protein: [17, 19, 23, 29],
  };

  const PRIMES = FOODKIND_PRIMES_TABLE[foodKind];
  const amount = PRIMES[Math.floor(Math.random() * PRIMES.length)];

  return hasDonation() ? amount : 0;
}

function setNeighbourhoodDonationsCB(
  housesLimit: number,
): Map<HouseNumber, HouseDonation> {
  const rand = Math.floor(Math.random() * 10);
  const length = rand < housesLimit ? housesLimit : rand;

  return Array.from({ length }).reduce<Map<HouseNumber, HouseDonation>>(
    (acc, _curr, index) => {
      const state: HouseDonation = {
        bagelAmount: receiveDonation("bagel"),
        bakedPieAmount: receiveDonation("bakedPie"),
        burritoAmount: receiveDonation("burrito"),
        cheesePocketsAmount: receiveDonation("cheesePockets"),
        friedPocketsAmount: receiveDonation("friedPockets"),
        proteinAmount: receiveDonation("protein"),
        visited: false,
      };
      acc.set(index, state);

      return acc;
    },
    new Map(),
  );
}

function Neighbourhood(): JSX.Element {
  const HOUSES_LIMIT = 5;
  const [neighbourhoodDonations, setNeighbourhoodDonations] = useState(() =>
    setNeighbourhoodDonationsCB(HOUSES_LIMIT),
  );
  const [housesRevealed, setHousesRevealed] = useState(1);

  useEffect(() => {
    setNeighbourhoodDonations(setNeighbourhoodDonationsCB(HOUSES_LIMIT));
  }, []);

  function handleKnock(houseNumber: HouseNumber): void {
    setNeighbourhoodDonations((prev) => {
      const neighbourhoodDonations = new Map(prev);
      const houseDonation = neighbourhoodDonations.get(houseNumber);
      if (houseDonation) {
        neighbourhoodDonations.set(houseNumber, {
          ...houseDonation,
          visited: true,
        });
      }
      return neighbourhoodDonations;
    });

    setHousesRevealed((prev) => prev + 1);
  }

  function sumDonations(
    neighbourhoodDonations: Map<HouseNumber, HouseDonation>,
    housesRevealed: number,
  ): TotalAlms {
    const initialAcc: TotalAlms = {
      bagelTotal: 0,
      bakedPieTotal: 0,
      burritoTotal: 0,
      cheesePocketsTotal: 0,
      friedPocketsTotal: 0,
      proteinTotal: 0,
    };

    return Array.from(neighbourhoodDonations).reduce<TotalAlms>(
      (acc, [houseNumber, houseDonation]) => {
        if (houseNumber >= housesRevealed) {
          return acc;
        }

        const {
          bagelAmount,
          bakedPieAmount,
          burritoAmount,
          cheesePocketsAmount,
          friedPocketsAmount,
          proteinAmount,
        } = houseDonation;
        acc.bagelTotal += bagelAmount;
        acc.bakedPieTotal += bakedPieAmount;
        acc.burritoTotal += burritoAmount;
        acc.cheesePocketsTotal += cheesePocketsAmount;
        acc.friedPocketsTotal += friedPocketsAmount;
        acc.proteinTotal += proteinAmount;

        return acc;
      },
      initialAcc,
    );
  }

  const houses = Array.from(neighbourhoodDonations.values()).map(
    (houseDonation, index) => {
      const {
        bagelAmount,
        bakedPieAmount,
        burritoAmount,
        cheesePocketsAmount,
        friedPocketsAmount,
        proteinAmount,
        visited,
      } = houseDonation;

      return visited ? (
        <div key={String(index)} className="house visited">
          <h3>🤗💐🌷🌹 House {index + 1} 🙏🌸🌺</h3>

          <p>{`Please have some bagels: ${bagelAmount}`}</p>
          <p>{`Please have some baked pies: ${bakedPieAmount}`}</p>
          <p>{`Please have some burritos: ${burritoAmount}`}</p>
          <p>{`Please have some cheese pockets: ${cheesePocketsAmount}`}</p>
          <p>{`Please have some fried pockets: ${friedPocketsAmount}`}</p>
          <p>{`Please have some protein: ${proteinAmount}`}</p>
        </div>
      ) : (
        <div key={String(index)} className="house">
          <h3>House {index + 1}</h3>
          <button onClick={() => handleKnock(index)}>Knock</button>
        </div>
      );
    },
  );

  const {
    bagelTotal,
    bakedPieTotal,
    burritoTotal,
    cheesePocketsTotal,
    friedPocketsTotal,
    proteinTotal,
  } = sumDonations(neighbourhoodDonations, housesRevealed);

  const neighbourhoodAlmsElement = (
    <div className="totals">
      <h2>Neighbourhood Alms</h2>
      <p>{`Bagels: ${bagelTotal}`}</p>
      <p>{`Baked Pies: ${bakedPieTotal}`}</p>
      <p>{`Burrito: ${burritoTotal}`}</p>
      <p>{`Cheese Pockets: ${cheesePocketsTotal}`}</p>
      <p>{`Fried Pockets: ${friedPocketsTotal}`}</p>
      <p>{`Protein: ${proteinTotal}`}</p>
    </div>
  );

  return (
    <div className="neighbourhood">
      <div className="houses">{houses.slice(0, housesRevealed)}</div>
      {neighbourhoodAlmsElement}
    </div>
  );
}

export default Neighbourhood;
