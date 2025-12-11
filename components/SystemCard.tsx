import React from 'react';
import { VehicleSystem } from '../types';
import { Icons } from './Icons';

interface SystemCardProps {
  system: VehicleSystem;
  selected: boolean;
  onClick: () => void;
}

const getIconForSystem = (system: VehicleSystem) => {
  switch (system) {
    case VehicleSystem.MOTOR: return <Icons.Engine size={24} />;
    case VehicleSystem.ARREFECIMENTO: return <Icons.Cooling size={24} />;
    case VehicleSystem.TRANSMISSAO: return <Icons.Transmission size={24} />;
    case VehicleSystem.INJECAO: return <Icons.Injection size={24} />;
    case VehicleSystem.ELETRICA: return <Icons.Electric size={24} />;
    case VehicleSystem.CLIMATIZACAO: return <Icons.Climate size={24} />;
    case VehicleSystem.FREIOS: return <Icons.Brakes size={24} />;
    case VehicleSystem.DIRECAO_SUSPENSAO: return <Icons.Suspension size={24} />;
    case VehicleSystem.BODY_CONTROL: return <Icons.Body size={24} />;
    case VehicleSystem.EXAUSTAO: return <Icons.Exhaust size={24} />;
    default: return <Icons.Wrench size={24} />;
  }
};

export const SystemCard: React.FC<SystemCardProps> = ({ system, selected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center p-4 rounded-lg border transition-all duration-200
        ${selected 
          ? 'bg-blue-600 border-blue-700 text-white shadow-md transform scale-105' 
          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-slate-50'
        }
      `}
    >
      <div className="mb-2 opacity-90">
        {getIconForSystem(system)}
      </div>
      <span className="text-xs font-semibold text-center uppercase tracking-wide leading-tight">
        {system}
      </span>
    </button>
  );
};