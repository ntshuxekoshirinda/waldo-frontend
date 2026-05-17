import React, { useState, useRef} from 'react';
import type{ MouseEvent } from 'react';
import './GameCanvas.css';

interface Animal {
  id: string;
  name: string;
}

export const GameCanvas: React.FC = () => {
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number } | null>(null);
  const [clickCoords, setClickCoords] = useState<{ x: number; y: number } | null>(null);
  const [foundAnimals, setFoundAnimals] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>('');

  const imageRef = useRef<HTMLImageElement>(null);

  // 1. Updated target list for your safari map
  const animalsToFind: Animal[] = [
    { id: '1', name: 'Eagle' },
    { id: '2', name: 'Kangaroo' },
    { id: '3', name: 'Lioness' },
  ];

  const handleImageClick = (e: MouseEvent<HTMLImageElement>) => {
    if (!imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    
    // Calculate click positions relative to the image borders
    const relativeX = e.clientX - rect.left;
    const relativeY = e.clientY - rect.top;

    // Convert to 0-100 scale percentages
    const percentX = Math.round((relativeX / rect.width) * 100);
    const percentY = Math.round((relativeY / rect.height) * 100);

    setClickCoords({ x: percentX, y: percentY });
    setDropdownPos({ x: relativeX, y: relativeY });
  };

  const handleAnimalSelect = async (animalName: string) => {
    if (!clickCoords) return;

    try {
      const response = await fetch('http://localhost:3000/game/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterName: animalName, // Matches your NestJS backend DTO property name
          clickedX: clickCoords.x,
          clickedY: clickCoords.y,
        }),
      });

      const data = await response.json();

      if (data.match) {
        setFeedback(`Fantastic! You spotted the ${animalName}!`);
        setFoundAnimals((prev) => [...prev, animalName]);
      } else {
        setFeedback(`Keep scanning! That's not the ${animalName}.`);
      }
    } catch (error) {
      console.error('Validation fetch breakdown:', error);
      setFeedback('Failed to reach validation server.');
    }

    setDropdownPos(null);
  };

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>Safari Pixel Search</h1>
        <p>Can you find all the hidden animals?</p>
        <div className="character-tracker">
          {animalsToFind.map((animal) => (
            <span 
              key={animal.id} 
              className={foundAnimals.includes(animal.name) ? 'found' : 'missing'}
            >
              {animal.name}
            </span>
          ))}
        </div>
        {feedback && <p className="feedback-toast">{feedback}</p>}
      </div>

      <div className="image-wrapper">
        <img
          ref={imageRef}
          src="/src/assets/safari-map.png" // Save your new image inside public/assets/safari-map.png
          alt="Safari Animals Map"
          onClick={handleImageClick}
          draggable={false}
        />

        {dropdownPos && (
          <>
            <div 
              className="targeting-box" 
              style={{ left: `${dropdownPos.x - 25}px`, top: `${dropdownPos.y - 25}px` }}
            />
            <div 
              className="selection-dropdown" 
              style={{ left: `${dropdownPos.x + 30}px`, top: `${dropdownPos.y}px` }}
            >
              <ul>
                {animalsToFind
                  .filter((a) => !foundAnimals.includes(a.name))
                  .map((animal) => (
                    <li key={animal.id} onClick={() => handleAnimalSelect(animal.name)}>
                      {animal.name}
                    </li>
                  ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};