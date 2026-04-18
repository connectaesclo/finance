export interface CreditHealth {
  score: number;
  label: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  color: string;
  breakdown: {
    dti: number;
    complexity: number;
    reliability: number;
  };
}

export const calculateDebtHealthScore = (
  totalEMI: number,
  monthlyIncome: number,
  loanCount: number,
  missedPayments: number
): CreditHealth => {
  // Base Score Components (Total 1000)
  let dtiScore = 0;
  let complexityScore = 0;
  let reliabilityScore = 0;

  // 1. DTI Score (Max 300)
  const dti = monthlyIncome > 0 ? (totalEMI / monthlyIncome) * 100 : 100;
  if (dti <= 30) dtiScore = 300;
  else if (dti <= 50) dtiScore = 150;
  else if (dti <= 70) dtiScore = 50;
  else dtiScore = 0;

  // 2. Complexity Score (Max 200)
  if (loanCount <= 1) complexityScore = 200;
  else if (loanCount <= 3) complexityScore = 150;
  else if (loanCount <= 5) complexityScore = 80;
  else complexityScore = 30;

  // 3. Reliability Score (Max 500)
  if (missedPayments === 0) reliabilityScore = 500;
  else if (missedPayments === 1) reliabilityScore = 350;
  else if (missedPayments === 2) reliabilityScore = 150;
  else reliabilityScore = 0;

  const totalScore = dtiScore + complexityScore + reliabilityScore;

  let label: 'Excellent' | 'Good' | 'Fair' | 'Poor' = 'Fair';
  let color = '#FF9500';

  if (totalScore >= 850) {
    label = 'Excellent';
    color = '#34C759'; // Success Green
  } else if (totalScore >= 700) {
    label = 'Good';
    color = '#007AFF'; // Info Blue
  } else if (totalScore >= 550) {
    label = 'Fair';
    color = '#FF9500'; // Warning Orange
  } else {
    label = 'Poor';
    color = '#FF3B30'; // Error Red
  }

  return {
    score: totalScore,
    label,
    color,
    breakdown: {
      dti: dtiScore,
      complexity: complexityScore,
      reliability: reliabilityScore,
    }
  };
};
