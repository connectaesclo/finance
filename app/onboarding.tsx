import React, { useState, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  FlatList, 
  Dimensions, 
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { Button } from '../components/Button';
import { useSettings } from '../hooks/useSettings';
import { useRouter } from 'expo-router';
import { TrendingUp, PieChart, ShieldCheck } from 'lucide-react-native';
import { getCurrencySymbol } from '../lib/formatters';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Track Expenses',
    description: 'Every cent accounted for. Categorize and monitor your spending habits instantly.',
    icon: PieChart,
  },
  {
    id: '2',
    title: 'Set Budgets',
    description: 'Stay within your limits. Set monthly targets and get notified before you overspend.',
    icon: ShieldCheck,
  },
  {
    id: '3',
    title: 'Save Smarter',
    description: 'Watch your wealth grow. Get personalized insights to optimize your savings.',
    icon: TrendingUp,
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [income, setIncome] = useState('');
  const [showIncomeScreen, setShowIncomeScreen] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const { completeOnboarding, currency } = useSettings();
  const router = useRouter();

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      setShowIncomeScreen(true);
    }
  };

  const handleFinish = async () => {
    await completeOnboarding(income);
    router.replace('/');
  };

  const renderSlide = ({ item }: { item: any }) => {
    const Icon = item.icon;
    return (
      <View style={styles.slide}>
        <View style={styles.iconContainer}>
          <Icon color={COLORS.primary} size={64} strokeWidth={1.5} />
        </View>
        <Text style={styles.headline}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    );
  };

  if (showIncomeScreen) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContent}
        >
          <View style={styles.incomeHeader}>
            <Image 
              source={require('../assets/logo.png')} 
              style={styles.logoSmall}
              resizeMode="contain"
            />
            <Text style={styles.incomeTitle}>One last thing</Text>
            <Text style={styles.incomeSubtitle}>What is your average monthly income?</Text>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.currencyPrefix}>{getCurrencySymbol(currency)}</Text>
            <TextInput
              style={styles.incomeInput}
              placeholder="0.00"
              keyboardType="numeric"
              value={income}
              onChangeText={setIncome}
              autoFocus
            />
          </View>

          <Button 
            title="Get Started" 
            onPress={handleFinish}
            style={styles.finishButton}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topSection}>
        <Image 
          source={require('../assets/logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.mainTitle}>Take Control{"\n"}of Your Money</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        keyExtractor={(item) => item.id}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => (
            <View 
              key={i} 
              style={[
                styles.dot, 
                i === currentIndex && styles.activeDot
              ]} 
            />
          ))}
        </View>

        <Button 
          title={currentIndex === SLIDES.length - 1 ? "Next" : "Continue"} 
          onPress={handleNext}
          style={styles.nextButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  topSection: {
    alignItems: 'center',
    paddingTop: SPACING.xl,
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: SPACING.md,
  },
  logoSmall: {
    width: 40,
    height: 40,
    marginBottom: SPACING.md,
  },
  mainTitle: {
    ...TYPOGRAPHY.h1,
    textAlign: 'center',
    lineHeight: 40,
  },
  slide: {
    width,
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  headline: {
    ...TYPOGRAPHY.h2,
    marginBottom: SPACING.md,
  },
  description: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  activeDot: {
    width: 24,
    backgroundColor: COLORS.primary,
  },
  nextButton: {
    width: '100%',
  },
  incomeHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  incomeTitle: {
    ...TYPOGRAPHY.h1,
    marginBottom: SPACING.xs,
  },
  incomeSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl,
  },
  currencyPrefix: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  incomeInput: {
    ...TYPOGRAPHY.h1,
    fontSize: 48,
    color: COLORS.primary,
    minWidth: 100,
  },
  finishButton: {
    width: '100%',
  },
});
