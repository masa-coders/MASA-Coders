import { NextRequest, NextResponse } from 'next/server';
import { FEATURES } from '@/lib/constants';
import { calculateEstimate } from '@/lib/utils';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectType, features, complexity = 'medium', timeline = 'normal', maintenance = false } = body;

    // Validate input
    if (!projectType || !Array.isArray(features)) {
      return NextResponse.json(
        errorResponse('Invalid input'),
        { status: 400 }
      );
    }

    // Base prices by project type
    const basePrices: Record<string, number> = {
      'Landing Page': 20000,
      'E-Commerce Store': 80000,
      'Web Application': 100000,
      'Mobile App': 120000,
      'AI Solution': 150000,
      'SaaS Platform': 200000,
      'Custom Integration': 50000,
    };

    const basePrice = basePrices[projectType] || 50000;
    const multipliers: number[] = [];

    // Get multipliers for selected features
    const projectFeatures = FEATURES[projectType as keyof typeof FEATURES] || [];
    features.forEach((featureName: string) => {
      const feature = projectFeatures.find(f => f.name === featureName);
      if (feature) {
        multipliers.push(feature.multiplier);
      }
    });

    // Calculate estimate
    const estimate =
      multipliers.length > 0 ? calculateEstimate(basePrice, multipliers) : { min: basePrice, max: basePrice * 1.5 };

    const complexityMultiplier = complexity === 'low' ? 0.9 : complexity === 'high' ? 1.35 : 1;
    const timelineMultiplier = timeline === 'rush' ? 1.25 : timeline === 'flexible' ? 0.92 : 1;
    const maintenanceMultiplier = maintenance ? 1.15 : 1;
    const finalMultiplier = complexityMultiplier * timelineMultiplier * maintenanceMultiplier;

    const adjusted = {
      min: Math.round(estimate.min * finalMultiplier),
      max: Math.round(estimate.max * finalMultiplier),
    };

    return NextResponse.json(
      successResponse(
        {
          projectType,
          features,
          estimate: adjusted,
          assumptions: {
            complexity,
            timeline,
            maintenance,
          },
        },
        'Estimate calculated'
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error('Estimator error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: 500 }
    );
  }
}
