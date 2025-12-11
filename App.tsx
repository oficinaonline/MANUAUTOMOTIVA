import React, { useState, useEffect } from 'react';
import { generateDiagnostic } from './services/geminiService';
import { VehicleData, VehicleSystem, DiagnosticResult, SavedRecord, ChecklistItem } from './types';
import { Icons } from './components/Icons';
import { SystemCard } from './components/SystemCard';
import { DiagnosticView } from './components/DiagnosticView';

const MOCK_CHECKLIST: ChecklistItem[] = [
  { id: '1', label: 'Nível de Óleo do Motor', checked: false },
  { id: '2', label: 'Líquido de Arrefecimento', checked: false },
  { id: '3', label: 'Fluido de Freio', checked: false },
  { id: '4', label: 'Estado da Bateria', checked: false },
  { id: '5', label: 'Luzes do Painel', checked: false },
  { id: '6', label: 'Pneus e Estepe', checked: false },
  { id: '7', label: 'Vazamentos Visíveis', checked: false },
];

function App() {
  const [view, setView] = useState<'new' | 'history' | 'report'>('new');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [vehicle, setVehicle] = useState<VehicleData>({
    id: Date.now().toString(),
    brand: '',
    model: '',
    year: '',
    engine: '',
    fuel: '',
    transmission: 'Manual',
    mileage: '',
    customerHistory: ''
  });
  const [selectedSystem, setSelectedSystem] = useState<VehicleSystem | null>(null);
  const [symptoms, setSymptoms] = useState('');
  
  // Results State
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [history, setHistory] = useState<SavedRecord[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(MOCK_CHECKLIST);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<SavedRecord | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('autodiag_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history");
      }
    }
  }, []);

  const handleDiagnose = async () => {
    if (!selectedSystem || !symptoms || !vehicle.brand || !vehicle.model) {
      setError("Por favor, preencha os dados do veículo, selecione um sistema e descreva os sintomas.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const diagnosis = await generateDiagnostic(vehicle, selectedSystem, symptoms);
      setResult(diagnosis);
      setView('new'); // Ensure we stay on the main view to see results
    } catch (err) {
      setError("Erro ao gerar diagnóstico. Verifique sua chave API ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = () => {
    if (!result || !selectedSystem) return;

    const newRecord: SavedRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      vehicle: { ...vehicle },
      symptoms,
      system: selectedSystem,
      result: result,
      checklist: checklist.reduce((acc, item) => ({...acc, [item.label]: item.checked}), {})
    };

    const updatedHistory = [newRecord, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('autodiag_history', JSON.stringify(updatedHistory));
    alert("Diagnóstico salvo no histórico.");
  };

  const handlePrint = () => {
    window.print();
  };

  const loadFromHistory = (record: SavedRecord) => {
    setSelectedHistoryItem(record);
    setView('report'); // Open in report view directly for viewing
  };

  const toggleChecklist = (id: string) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const resetForm = () => {
    setResult(null);
    setSymptoms('');
    setSelectedSystem(null);
    setVehicle({
      id: Date.now().toString(),
      brand: '',
      model: '',
      year: '',
      engine: '',
      fuel: '',
      transmission: 'Manual',
      mileage: '',
      customerHistory: ''
    });
    setChecklist(MOCK_CHECKLIST.map(i => ({...i, checked: false})));
    setSelectedHistoryItem(null);
  };

  // Render Report View (for printing/viewing history)
  if (view === 'report' && (selectedHistoryItem || result)) {
    const dataToDisplay = selectedHistoryItem || { vehicle, result: result!, symptoms, system: selectedSystem, date: new Date().toISOString() };
    
    return (
      <div className="bg-white min-h-screen text-slate-900 p-8">
        <div className="max-w-4xl mx-auto border border-slate-300 p-8 shadow-lg print:shadow-none print:border-none">
          <div className="flex justify-between items-center border-b-2 border-slate-800 pb-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tighter uppercase text-slate-900">AutoDiagnóstico <span className="text-blue-700">Pro</span></h1>
              <p className="text-sm text-slate-500">Relatório Técnico Profissional</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm">Data: {new Date(dataToDisplay.date).toLocaleDateString()}</p>
              <p className="font-mono text-sm">ID: {dataToDisplay.id?.slice(-6)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Veículo</h3>
              <p className="font-bold text-lg">{dataToDisplay.vehicle.brand} {dataToDisplay.vehicle.model}</p>
              <p>{dataToDisplay.vehicle.year} • {dataToDisplay.vehicle.engine}</p>
              <p>{dataToDisplay.vehicle.transmission} • {dataToDisplay.vehicle.mileage} KM</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Sistema & Sintomas</h3>
              <p className="font-semibold text-blue-700">{dataToDisplay.system}</p>
              <p className="italic text-slate-600 mt-1">"{dataToDisplay.symptoms}"</p>
            </div>
          </div>

          {dataToDisplay.result && (
            <>
              <div className="mb-8">
                <h2 className="text-xl font-bold bg-slate-100 p-2 border-l-4 border-slate-800 mb-4">Diagnóstico: {dataToDisplay.result.diagnosisTitle}</h2>
                <p className="text-justify leading-relaxed mb-4">{dataToDisplay.result.summary}</p>
                
                <h3 className="font-bold mt-6 mb-2">Causas Prováveis</h3>
                <ul className="list-disc list-inside space-y-1">
                  {dataToDisplay.result.probableCauses.map((c, i) => (
                    <li key={i}>
                      <span className="font-semibold">{c.cause}</span>: {c.reasoning}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-8 page-break-inside-avoid">
                <h3 className="font-bold border-b border-slate-300 mb-3 pb-1">Procedimentos Recomendados</h3>
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="p-2">Teste</th>
                      <th className="p-2">Ferramenta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataToDisplay.result.recommendedTests.map((t, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="p-2 font-medium">{t.testName}</td>
                        <td className="p-2 text-slate-500">{t.tools}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mb-8 border border-slate-200 p-4 rounded bg-slate-50 page-break-inside-avoid">
                <h3 className="font-bold text-slate-700 mb-2">Checklist de Inspeção</h3>
                <div className="grid grid-cols-2 gap-2">
                   {/* If it's history, we might not have saved checklist perfectly in this simple version, but fallback to render */}
                   {(selectedHistoryItem ? Object.entries(selectedHistoryItem.checklist || {}) : checklist.map(c => [c.label, c.checked])).map(([label, checked], i) => (
                      <div key={i} className="flex items-center">
                        <div className={`w-4 h-4 border mr-2 flex items-center justify-center ${checked ? 'bg-slate-800 border-slate-800 text-white' : 'border-slate-400'}`}>
                          {checked && <Icons.Check size={12} />}
                        </div>
                        <span className="text-sm">{label as string}</span>
                      </div>
                   ))}
                </div>
              </div>
            </>
          )}
          
          <div className="mt-12 pt-8 border-t border-slate-200 text-center text-xs text-slate-400 no-print">
            <button onClick={() => setView('new')} className="text-blue-600 hover:underline mr-4">Voltar</button>
            <button onClick={() => window.print()} className="bg-blue-600 text-white px-4 py-2 rounded">Imprimir</button>
          </div>
          <div className="hidden print:block mt-24 text-center border-t border-slate-300 pt-2">
            <p className="text-xs text-slate-400">Gerado por AutoDiagnóstico Pro • Documento Técnico</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100 text-slate-800 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white mb-1">
            <Icons.Wrench className="text-blue-500" />
            <span className="font-bold text-lg tracking-tight">AutoDiag<span className="text-blue-500">Pro</span></span>
          </div>
          <p className="text-xs text-slate-500">Sistema Inteligente para Oficinas</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => { setView('new'); resetForm(); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${view === 'new' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
          >
            <Icons.Tool size={20} />
            <span>Novo Diagnóstico</span>
          </button>
          
          <button 
            onClick={() => setView('history')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${view === 'history' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
          >
            <Icons.List size={20} />
            <span>Histórico</span>
          </button>
        </nav>

        <div className="p-4 bg-slate-950 text-xs text-slate-500 border-t border-slate-800">
          <p>v1.0.0 • Professional Edition</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8">
        
        {view === 'history' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <Icons.Database className="text-blue-600" />
              Histórico da Oficina
            </h2>
            {history.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                <p className="text-slate-400">Nenhum diagnóstico salvo ainda.</p>
              </div>
            ) : (
              <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs">
                    <tr>
                      <th className="p-4">Data</th>
                      <th className="p-4">Veículo</th>
                      <th className="p-4">Sistema</th>
                      <th className="p-4">Diagnóstico</th>
                      <th className="p-4">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 text-sm font-mono text-slate-500">{new Date(record.date).toLocaleDateString()}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{record.vehicle.brand} {record.vehicle.model}</div>
                          <div className="text-xs text-slate-500">{record.vehicle.year} • {record.vehicle.id.slice(-4)}</div>
                        </td>
                        <td className="p-4 text-sm text-slate-600">{record.system}</td>
                        <td className="p-4">
                          <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                            {record.result.diagnosisTitle}
                          </span>
                        </td>
                        <td className="p-4">
                          <button 
                            onClick={() => loadFromHistory(record)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Icons.ArrowRight size={20} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {view === 'new' && (
          <div className="max-w-5xl mx-auto space-y-8">
            
            {/* 1. Vehicle Information */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                <span className="w-6 h-6 bg-slate-800 text-white rounded-full flex items-center justify-center text-xs">1</span>
                Dados do Veículo
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Marca</label>
                  <input 
                    type="text" 
                    value={vehicle.brand}
                    onChange={e => setVehicle({...vehicle, brand: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                    placeholder="Ex: Fiat" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Modelo</label>
                  <input 
                    type="text" 
                    value={vehicle.model}
                    onChange={e => setVehicle({...vehicle, model: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                    placeholder="Ex: Toro" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ano</label>
                  <input 
                    type="number" 
                    value={vehicle.year}
                    onChange={e => setVehicle({...vehicle, year: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                    placeholder="2020" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Motor</label>
                  <input 
                    type="text" 
                    value={vehicle.engine}
                    onChange={e => setVehicle({...vehicle, engine: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                    placeholder="Ex: 2.0 Diesel" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Combustível</label>
                  <select 
                    value={vehicle.fuel}
                    onChange={e => setVehicle({...vehicle, fuel: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none bg-white"
                  >
                    <option value="">Selecione</option>
                    <option value="Flex">Flex</option>
                    <option value="Gasolina">Gasolina</option>
                    <option value="Etanol">Etanol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Híbrido">Híbrido</option>
                    <option value="Elétrico">Elétrico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Câmbio</label>
                  <select 
                    value={vehicle.transmission}
                    onChange={e => setVehicle({...vehicle, transmission: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none bg-white"
                  >
                    <option value="Manual">Manual</option>
                    <option value="Automático">Automático</option>
                    <option value="CVT">CVT</option>
                    <option value="Automatizado">Automatizado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">KM</label>
                  <input 
                    type="text" 
                    value={vehicle.mileage}
                    onChange={e => setVehicle({...vehicle, mileage: e.target.value})}
                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 outline-none" 
                    placeholder="100000" 
                  />
                </div>
              </div>
            </section>

            {/* 2. System Selection */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                <span className="w-6 h-6 bg-slate-800 text-white rounded-full flex items-center justify-center text-xs">2</span>
                Sistema Afetado
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {Object.values(VehicleSystem).map((sys) => (
                  <SystemCard 
                    key={sys}
                    system={sys}
                    selected={selectedSystem === sys}
                    onClick={() => setSelectedSystem(sys)}
                  />
                ))}
              </div>
            </section>

            {/* 3. Symptoms */}
            <section className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                  <span className="w-6 h-6 bg-slate-800 text-white rounded-full flex items-center justify-center text-xs">3</span>
                  Relato de Sintomas
                </h3>
                <textarea
                  className="w-full h-40 p-3 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none font-mono text-sm"
                  placeholder="Descreva tecnicamente o problema...&#10;Ex: Motor falha em alta rotação, luz de injeção acesa, código P0300."
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                />
                <div className="mt-2 text-xs text-slate-500 flex gap-2">
                  <span className="font-bold">Dica:</span>
                  <span>Seja específico. Inclua códigos de erro OBD se disponíveis.</span>
                </div>
              </div>
              
              <div className="w-full md:w-80 bg-slate-50 p-6 rounded-lg border border-slate-200">
                <h3 className="text-sm font-bold text-slate-700 uppercase mb-3 flex items-center gap-2">
                  <Icons.Check size={16} /> Checklist Rápido
                </h3>
                <div className="space-y-2">
                  {checklist.map(item => (
                    <label key={item.id} className="flex items-center space-x-2 cursor-pointer hover:bg-slate-100 p-1 rounded">
                      <input 
                        type="checkbox" 
                        checked={item.checked}
                        onChange={() => toggleChecklist(item.id)}
                        className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                      />
                      <span className="text-sm text-slate-700">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded border border-red-200 flex items-center gap-2">
                 <Icons.AlertTriangle size={20} />
                 {error}
              </div>
            )}

            {/* Action Button */}
            {!result && (
              <div className="flex justify-end">
                <button
                  onClick={handleDiagnose}
                  disabled={loading}
                  className={`
                    flex items-center space-x-3 px-8 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg shadow-lg shadow-blue-200 transition-all
                    hover:bg-blue-700 hover:shadow-xl hover:-translate-y-1
                    disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
                  `}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analisando com IA...</span>
                    </>
                  ) : (
                    <>
                      <Icons.Search size={24} />
                      <span>Gerar Diagnóstico Profissional</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* 4. Results Section */}
            {result && (
               <DiagnosticView 
                 result={result} 
                 vehicle={vehicle}
                 onSave={saveToHistory}
                 onPrint={handlePrint}
                 isSaving={false}
               />
            )}

          </div>
        )}
      </main>
    </div>
  );
}

export default App;