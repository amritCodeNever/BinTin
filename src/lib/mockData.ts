export const ABV_IIITM_COORDS: [number, number] = [26.2499, 78.1734];

// Utility to generate random coords around the university
const generateRandomOffset = () => (Math.random() - 0.5) * 0.008;

const categories = ["organic", "recyclable", "hazardous", "medical", "general"];
const locations = [
  "Main Academic Block", "MDP Center", "Library", "BH-1", "BH-2", "BH-3", "GH",
  "Cafeteria", "Sports Complex", "Main Gate", "Faculty Block A", "Faculty Block B",
  "Open Air Theatre", "Reading Room", "Tennis Court"
];

export const MOCK_BINS = categories.flatMap((type, typeIndex) => {
  return Array.from({ length: 10 }).map((_, i) => {
    const id = `${type}-${i + 1}`;
    const name = `${type.charAt(0).toUpperCase() + type.slice(1)} Bin - ${locations[(typeIndex * 10 + i) % locations.length]}`;
    return {
      id,
      name,
      type,
      distance: Math.floor(Math.random() * 800) + 50, // 50m to 850m
      fillLevel: Math.floor(Math.random() * 100),
      latitude: ABV_IIITM_COORDS[0] + generateRandomOffset(),
      longitude: ABV_IIITM_COORDS[1] + generateRandomOffset()
    };
  });
});
