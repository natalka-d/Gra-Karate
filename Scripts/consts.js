const WIDTH = 800;
const HEIGHT = 600;

// Kolejność pasów według stylu OYAMA KARATE z motywującymi komunikatami
const BELTS = [
    { name: "Biały Pas (9 Kyu)", reqScore: 0, color: "#ffffff", trivia: "Doskonale rozpocząłeś swoją drogę! Pamiętaj, że każdy mistrz był kiedyś początkującym. Trenuj dalej!" },
    { name: "Niebieski Pas (8 Kyu)", reqScore: 10, color: "#2196f3", trivia: "Świetnie ci idzie! Twoje techniki stają się płynniejsze. Czujesz już rytm walki!" },
    { name: "Żółty Pas (6 Kyu)", reqScore: 20, color: "#ffeb3b", trivia: "Jesteś coraz lepszy! Żółty pas to dowód na to, że Twoja siła i stabilność mocno wzrosły." },
    { name: "Pomarańczowy Pas (4 Kyu)", reqScore: 30, color: "#ff9800", trivia: "Fantastyczna seria! Pokazujesz prawdziwego ducha walki, nie zatrzymuj się teraz!" },
    { name: "Zielony Pas (2 Kyu)", reqScore: 40, color: "#4caf50", trivia: "Niewiarygodny postęp! Wkraczasz na poziom zaawansowany. Twoja koncentracja jest imponująca!" },
    { name: "Brązowy Pas (1 Kyu)", reqScore: 52, color: "#795548", trivia: "Jesteś o krok od mistrzostwa! Od teraz wymagany jest absolutny refleks. Przygotuj się na okrzyk KIAI!" },
    { name: "Czarny Pas (1 Dan)", reqScore: 65, color: "#111111", trivia: "Osiągnąłeś szczyt! Stałeś się prawdziwym mistrzem. Droga wojownika nigdy się nie kończy!" }
];

// Baza technik - MAX 3 przyciski w kombinacji, żeby gra była grywalna
const TECHNIQUES = [
    { name: "Seiken Chudan Tsuki", keys: ["ArrowRight", "ArrowRight"], symbols: ["→", "→"], minBelt: 0, staminaCost: 5 },
    { name: "Oi-Tsuki", keys: ["ArrowUp", "ArrowRight"], symbols: ["↑", "→"], minBelt: 0, staminaCost: 6 },
    
    { name: "Mae-Geri (Kopnięcie w przód)", keys: ["ArrowUp", "ArrowUp"], symbols: ["↑", "↑"], minBelt: 1, staminaCost: 10 },
    { name: "Seiken Jodan Uke", keys: ["ArrowLeft", "ArrowUp"], symbols: ["←", "↑"], minBelt: 1, staminaCost: 8 },
    
    { name: "Gedan Barai", keys: ["ArrowDown", "ArrowLeft"], symbols: ["↓", "←"], minBelt: 2, staminaCost: 8 },
    { name: "Yoko-Geri (Kopnięcie w bok)", keys: ["ArrowLeft", "ArrowLeft", "ArrowUp"], symbols: ["←", "←", "↑"], minBelt: 2, staminaCost: 12 },
    
    { name: "Chudan Mawashi-Geri", keys: ["ArrowRight", "ArrowUp", "ArrowDown"], symbols: ["→", "↑", "↓"], minBelt: 3, staminaCost: 14 },
    
    // Od pasa zielonego (indeks 4) wchodzą klawisze WASD
    { name: "Kombinacja: Shuto Uke", keys: ["KeyW", "ArrowLeft", "KeyS"], symbols: ["W", "←", "S"], minBelt: 4, staminaCost: 15 },
    { name: "Kombinacja: Uraken Uchi", keys: ["KeyA", "KeyD", "ArrowRight"], symbols: ["A", "D", "→"], minBelt: 4, staminaCost: 15 },
    
    { name: "Kata: Pinan Sono Ichi", keys: ["KeyW", "ArrowLeft", "KeyRight"], symbols: ["W", "←", "→"], minBelt: 5, staminaCost: 18 },
    { name: "Kata: Pinan Sono Ni", keys: ["KeyA", "KeyD", "KeyW"], symbols: ["A", "D", "W"], minBelt: 5, staminaCost: 20 }
];