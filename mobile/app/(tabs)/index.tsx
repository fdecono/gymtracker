import { useState } from 'react';
import { StyleSheet, ScrollView, View, Text } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export default function HomeScreen() {
  const [inputValue, setInputValue] = useState('');
  const [weight, setWeight] = useState('');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Text style={Typography.h1}>GymTracker</Text>
        <Text style={[Typography.bodySmall, { marginTop: Tokens.spacing.xs }]}>
          Design System Test
        </Text>

        {/* Typography Demo */}
        <Card style={{ marginTop: Tokens.spacing.xl }}>
          <Text style={Typography.h2}>Typography</Text>
          <Text style={[Typography.body, { marginTop: Tokens.spacing.md }]}>
            This is body text using our design system
          </Text>
          <Text style={[Typography.bodySmall, { marginTop: Tokens.spacing.sm }]}>
            And this is small body text
          </Text>
        </Card>

        {/* Button Demo */}
        <Card style={{ marginTop: Tokens.spacing.lg }}>
          <Text style={Typography.h3}>Buttons</Text>
          <View style={{ gap: Tokens.spacing.md, marginTop: Tokens.spacing.md }}>
            <Button title="Primary Button" onPress={() => {}} variant="primary" />
            <Button title="Secondary Button" onPress={() => {}} variant="secondary" />
            <Button title="Ghost Button" onPress={() => {}} variant="ghost" />
            <Button title="Destructive" onPress={() => {}} variant="destructive" />
            <Button
              title="Loading..."
              onPress={() => {}}
              variant="primary"
              loading
            />
            <Button
              title="Disabled"
              onPress={() => {}}
              variant="primary"
              disabled
            />
          </View>
        </Card>

        {/* Input Demo */}
        <Card style={{ marginTop: Tokens.spacing.lg }}>
          <Text style={Typography.h3}>Inputs</Text>
          <View style={{ gap: Tokens.spacing.lg, marginTop: Tokens.spacing.md }}>
            <Input
              label="Exercise Name"
              value={inputValue}
              onChangeText={setInputValue}
              placeholder="e.g., Bench Press"
            />
            <View style={{ flexDirection: 'row', gap: Tokens.spacing.md, alignItems: 'flex-end' }}>
              <Input
                label="Weight (kg)"
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                variant="workout"
              />
              <Text style={Typography.body}>Large workout input</Text>
            </View>
          </View>
        </Card>

        {/* Card Variants */}
        <View style={{ gap: Tokens.spacing.md, marginTop: Tokens.spacing.lg }}>
          <Card variant="default">
            <Text style={Typography.body}>Default Card</Text>
          </Card>
          <Card variant="elevated">
            <Text style={Typography.body}>Elevated Card</Text>
          </Card>
          <Card variant="bordered">
            <Text style={Typography.body}>Bordered Card</Text>
          </Card>
          <Card variant="default" active>
            <Text style={Typography.body}>Active Card</Text>
          </Card>
        </View>

        {/* Colors Demo */}
        <Card style={{ marginTop: Tokens.spacing.lg, marginBottom: Tokens.spacing.xxl }}>
          <Text style={Typography.h3}>Colors</Text>
          <View style={{ gap: Tokens.spacing.sm, marginTop: Tokens.spacing.md }}>
            <View style={styles.colorRow}>
              <View style={[styles.colorSwatch, { backgroundColor: Tokens.accent.primary }]} />
              <Text style={Typography.bodySmall}>Purple Primary</Text>
            </View>
            <View style={styles.colorRow}>
              <View style={[styles.colorSwatch, { backgroundColor: Tokens.status.success }]} />
              <Text style={Typography.bodySmall}>Success Green</Text>
            </View>
            <View style={styles.colorRow}>
              <View style={[styles.colorSwatch, { backgroundColor: Tokens.status.warning }]} />
              <Text style={Typography.bodySmall}>Warning Orange</Text>
            </View>
            <View style={styles.colorRow}>
              <View style={[styles.colorSwatch, { backgroundColor: Tokens.status.error }]} />
              <Text style={Typography.bodySmall}>Error Red</Text>
            </View>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Tokens.bg.base,
  },
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
    paddingBottom: Tokens.layout.safeBottom,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: Tokens.radius.sm,
  },
});
