
export enum AppView {
  LOGIN = 'LOGIN',
  HOME = 'HOME',
  OXIDATION_GAME = 'OXIDATION_GAME',
  REDOX_IDENTIFICATION = 'REDOX_IDENTIFICATION',
  REDOX_BALANCING = 'REDOX_BALANCING',
  PROFILE = 'PROFILE',
  LEADERBOARD = 'LEADERBOARD'
}

export interface User {
  name: string;
  email: string;
}

export interface Medal {
  id: string;
  title: string;
  icon: string;
  description: string;
  praise: string;
  category: 'speed' | 'id' | 'balance' | 'special';
  level: 1 | 2 | 3;
}

export interface UserStats {
  oxidationSpeedStreak: number;
  oxidationSpeedMaxStreak: number;
  oxidationSpeedTotal: number;
  oxidationSpeedAvgTime: number;
  
  identificationTotal: number;
  identificationPerfectCount: number;
  
  balancingTotal: number;
  balancingComplexCount: number;
  
  loginStreak: number;
  lastLoginDate: string;
  retryCount: number;
  
  medals: string[];
}

export interface OxidationGameData {
  formula: string;
  elements: {
    symbol: string;
    oxidationState: string;
    isHidden: boolean;
    hint?: string;
  }[];
  explanation: string;
}

export interface RedoxPart1Data {
  reaction: string;
  reactants: {
    formula: string;
    type: 'oxidant' | 'reductant' | 'none';
  }[];
}

export interface RedoxPart2Data {
  halfReactions: {
    equation: string;
    type: 'oxidation' | 'reduction';
  }[];
}

export interface BalancingStep1Data {
  equationParts: {
    text: string;
    hasInput: boolean;
    correctValue: string;
    targetSymbol: string;
  }[];
  explanation: string;
}

export interface BalancingStep2Data {
  oxidant: string;
  reductant: string;
  oxidationProcess: string;
  reductionProcess: string;
  explanation: string;
}

export interface BalancingStep3Data {
  oxidationFactor: number;
  reductionFactor: number;
  explanation: string;
}

export interface BalancingStep4Data {
  balancedEquation: string;
  coefficients: string[];
  explanation: string;
}
