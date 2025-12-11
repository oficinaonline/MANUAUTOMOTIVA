import { GoogleGenAI, Type, Schema } from "@google/genai";
import { VehicleData, VehicleSystem, DiagnosticResult } from "../types";

const SYSTEM_INSTRUCTION = `
Você é um Engenheiro Automotivo Sênior e Especialista em Diagnóstico Avançado.
Seu objetivo é auxiliar mecânicos profissionais a diagnosticar falhas em veículos.
Sua linguagem deve ser técnica, precisa, direta e em Português do Brasil.
Evite linguagem informal. Use termos técnicos da indústria (ABNT/SAE).

Ao analisar os dados, considere:
1. Sintomas relatados.
2. Especificações do veículo (motor, ano, combustível).
3. Sistema selecionado.

Forneça uma resposta estruturada contendo:
- Diagnóstico provável (título).
- Resumo técnico do problema.
- Lista de causas prováveis (ordenadas por probabilidade).
- Testes recomendados (procedimentos reais de oficina: multímetro, scanner, manômetro, osciloscópio).
- Peças envolvidas e localização.
- Avaliação de risco (segurança do condutor e integridade do veículo).
- Possíveis códigos OBD-II associados.
`;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    diagnosisTitle: { type: Type.STRING, description: "Título técnico curto do diagnóstico principal." },
    summary: { type: Type.STRING, description: "Explicação técnica do comportamento da falha." },
    probableCauses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          cause: { type: Type.STRING },
          probability: { type: Type.STRING, description: "Alta, Média ou Baixa" },
          reasoning: { type: Type.STRING, description: "Por que isso é uma causa provável baseada nos sintomas." },
        },
      },
    },
    recommendedTests: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          testName: { type: Type.STRING },
          procedure: { type: Type.STRING, description: "Passo a passo técnico resumido." },
          tools: { type: Type.STRING, description: "Ferramentas necessárias (Scanner, Multímetro, etc)." },
        },
      },
    },
    partsInvolved: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          partName: { type: Type.STRING },
          location: { type: Type.STRING, description: "Localização no veículo." },
        },
      },
    },
    riskAssessment: {
      type: Type.OBJECT,
      properties: {
        level: { type: Type.STRING, enum: ["BAIXO", "MÉDIO", "ALTO", "CRÍTICO"] },
        description: { type: Type.STRING },
        safetyWarning: { type: Type.STRING, description: "Aviso de segurança urgente se houver (ex: risco de incêndio, perda de freio)." },
      },
    },
    obdCodes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Códigos DTC/OBD-II prováveis (ex: P0300, P0420)."
    }
  },
  required: ["diagnosisTitle", "summary", "probableCauses", "recommendedTests", "partsInvolved", "riskAssessment"],
};

export const generateDiagnostic = async (
  vehicle: VehicleData,
  system: VehicleSystem,
  symptoms: string
): Promise<DiagnosticResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key não encontrada. Configure a variável de ambiente.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    DADOS DO VEÍCULO:
    Marca: ${vehicle.brand}
    Modelo: ${vehicle.model}
    Ano: ${vehicle.year}
    Motor: ${vehicle.engine}
    Combustível: ${vehicle.fuel}
    Transmissão: ${vehicle.transmission}
    KM: ${vehicle.mileage}
    
    SISTEMA AFETADO: ${system}
    
    SINTOMAS RELATADOS PELO TÉCNICO:
    ${symptoms}
    
    HISTÓRICO/OBSERVAÇÕES:
    ${vehicle.customerHistory || "Nenhum histórico informado."}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2, // Low temperature for precision
      },
    });

    const text = response.text;
    if (!text) throw new Error("Sem resposta da IA");

    return JSON.parse(text) as DiagnosticResult;
  } catch (error) {
    console.error("Erro ao gerar diagnóstico:", error);
    throw error;
  }
};