import React, { useState } from 'react';
import { DiagnosticResult, VehicleData } from '../types';
import { Icons } from './Icons';

interface DiagnosticViewProps {
  result: DiagnosticResult;
  vehicle: VehicleData;
  onSave: () => void;
  onPrint: () => void;
  isSaving: boolean;
}

export const DiagnosticView: React.FC<DiagnosticViewProps> = ({ result, vehicle, onSave, onPrint, isSaving }) => {
  const [activeTab, setActiveTab] = useState<'diagnosis' | 'tests' | 'parts'>('diagnosis');

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'CRÍTICO': return 'bg-red-600 text-white';
      case 'ALTO': return 'bg-orange-500 text-white';
      case 'MÉDIO': return 'bg-yellow-500 text-black';
      default: return 'bg-green-600 text-white';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${getRiskColor(result.riskAssessment.level)}`}>
                Risco: {result.riskAssessment.level}
              </span>
              {result.obdCodes && result.obdCodes.length > 0 && (
                 <div className="flex space-x-1">
                   {result.obdCodes.map(code => (
                     <span key={code} className="px-2 py-1 bg-slate-800 text-slate-200 text-xs font-mono rounded">
                       {code}
                     </span>
                   ))}
                 </div>
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-800">{result.diagnosisTitle}</h2>
            <p className="text-slate-500 mt-1 text-sm">{vehicle.brand} {vehicle.model} • {vehicle.engine}</p>
          </div>
          <div className="flex space-x-2 no-print">
            <button 
              onClick={onSave}
              disabled={isSaving}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-800 text-white rounded hover:bg-slate-700 transition disabled:opacity-50"
            >
              <Icons.Save size={16} />
              <span>{isSaving ? 'Salvando...' : 'Salvar'}</span>
            </button>
            <button 
              onClick={onPrint}
              className="flex items-center space-x-2 px-4 py-2 border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition"
            >
              <Icons.Print size={16} />
              <span>Relatório</span>
            </button>
          </div>
        </div>
        
        {/* Risk Warning if Critical */}
        {(result.riskAssessment.level === 'CRÍTICO' || result.riskAssessment.level === 'ALTO') && (
          <div className="bg-red-50 p-4 border-l-4 border-red-500 flex items-start space-x-3">
            <Icons.Brakes className="text-red-600 flex-shrink-0 mt-1" size={20} />
            <div>
              <h4 className="font-bold text-red-800">Atenção Crítica</h4>
              <p className="text-red-700 text-sm">{result.riskAssessment.description} {result.riskAssessment.safetyWarning}</p>
            </div>
          </div>
        )}

        <div className="p-6 bg-slate-50">
           <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Resumo Técnico</h3>
           <p className="text-slate-800 leading-relaxed">{result.summary}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 no-print">
        <button
          onClick={() => setActiveTab('diagnosis')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'diagnosis' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Causas Prováveis
        </button>
        <button
          onClick={() => setActiveTab('tests')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'tests' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Testes Recomendados
        </button>
        <button
          onClick={() => setActiveTab('parts')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'parts' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Peças & Componentes
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 min-h-[300px]">
        
        {activeTab === 'diagnosis' && (
          <div className="space-y-4">
            {result.probableCauses.map((cause, idx) => (
              <div key={idx} className="flex items-start p-4 border border-slate-100 rounded bg-slate-50 hover:bg-white transition">
                <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 mr-4 ${idx === 0 ? 'bg-blue-600' : 'bg-slate-300'}`} />
                <div>
                  <div className="flex items-center space-x-3">
                    <h4 className="font-semibold text-slate-800">{cause.cause}</h4>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${cause.probability === 'Alta' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'}`}>
                      Prob: {cause.probability}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{cause.reasoning}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-6">
            {result.recommendedTests.map((test, idx) => (
              <div key={idx} className="border-l-2 border-blue-500 pl-4 py-1">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    <Icons.Tool size={16} className="text-slate-400"/>
                    {test.testName}
                  </h4>
                  <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 font-mono border border-slate-200">
                    {test.tools}
                  </span>
                </div>
                <p className="text-slate-600 text-sm whitespace-pre-wrap">{test.procedure}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'parts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.partsInvolved.map((part, idx) => (
              <div key={idx} className="flex items-center p-3 bg-slate-50 border border-slate-200 rounded">
                <div className="p-2 bg-white rounded border border-slate-100 mr-3">
                  <Icons.Settings size={20} className="text-slate-400" />
                </div>
                <div>
                  <h5 className="font-semibold text-slate-800 text-sm">{part.partName}</h5>
                  <p className="text-xs text-slate-500">Local: {part.location}</p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};