import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { parseCoachMessage, parsedWorkoutToPlan } from '@/lib/parseCoachMessage';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionPill } from '@/components/SectionPill';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Parser Test Screen
 * For testing the coach message parser
 */
export default function ParserTestScreen() {
  const [input, setInput] = useState(SAMPLE_MESSAGE);
  const [parsed, setParsed] = useState<any>(null);

  const handleParse = () => {
    const result = parseCoachMessage(input);
    setParsed(result);
    console.log('Parsed result:', JSON.stringify(result, null, 2));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={Typography.h1}>Parser Test</Text>

          {/* Input */}
          <Card style={{ marginTop: Tokens.spacing.xl }}>
            <Text style={[Typography.label, { marginBottom: Tokens.spacing.sm }]}>
              Coach Message
            </Text>
            <TextInput
              style={styles.textArea}
              value={input}
              onChangeText={setInput}
              multiline
              numberOfLines={15}
              placeholder="Paste coach message here..."
              placeholderTextColor={Tokens.text.disabled}
              keyboardAppearance="dark"
            />
            <Button
              title="Parse Message"
              onPress={handleParse}
              variant="primary"
              style={{ marginTop: Tokens.spacing.lg }}
            />
          </Card>

          {/* Output */}
          {parsed && (
            <Card style={{ marginTop: Tokens.spacing.lg }}>
              <Text style={Typography.h3}>Parsed Result</Text>

              <View style={{ marginTop: Tokens.spacing.lg }}>
                <Text style={Typography.label}>Title</Text>
                <Text style={[Typography.body, { marginTop: Tokens.spacing.xs }]}>
                  {parsed.title}
                  {parsed.day && ` (Día ${parsed.day})`}
                </Text>
              </View>

              <View style={{ marginTop: Tokens.spacing.lg }}>
                <Text style={Typography.label}>
                  Sections ({parsed.sections.length})
                </Text>

                {parsed.sections.map((section: any, index: number) => (
                  <View
                    key={index}
                    style={{
                      marginTop: Tokens.spacing.md,
                      padding: Tokens.spacing.md,
                      backgroundColor: Tokens.bg.elevated2,
                      borderRadius: Tokens.radius.sm,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Tokens.spacing.sm }}>
                      <SectionPill kind={section.kind} name={section.name} />
                      {section.rounds && (
                        <Text style={Typography.caption}>
                          {section.rounds} rondas
                        </Text>
                      )}
                      {section.time && (
                        <Text style={Typography.caption}>
                          {section.time} min
                        </Text>
                      )}
                    </View>

                    {section.exercises.map((exercise: any, exIndex: number) => (
                      <View
                        key={exIndex}
                        style={{
                          marginTop: Tokens.spacing.sm,
                          paddingLeft: Tokens.spacing.md,
                        }}
                      >
                        <Text style={Typography.bodySmall}>
                          • {exercise.name}
                          {exercise.target && (
                            <Text style={{ color: Tokens.text.tertiary }}>
                              {' → '}
                              {exercise.target}
                            </Text>
                          )}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </Card>
          )}

          {parsed === null && input && (
            <Card style={{ marginTop: Tokens.spacing.lg }}>
              <Text style={[Typography.body, { color: Tokens.status.error }]}>
                Failed to parse message. Check format.
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const SAMPLE_MESSAGE = `DÍA 22 — Press Militar Max + Rings + Dips

🔥 ENTRADA (2 rondas)
• Shoulder Mobility
• Wrist Prep

⚡ POTENCIA
• Press Militar → 5×3 @ 50kg

🏋️ PRINCIPAL
• Ring Dips → 4×8-10
• Ring Rows → 4×10-12

➕ COMPLEMENTARIOS
• Lateral Raises → 3×15 @ 8kg`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Tokens.bg.base,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
    paddingBottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight,
  },
  textArea: {
    ...Typography.body,
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    padding: Tokens.spacing.md,
    minHeight: 250,
    fontFamily: 'Courier',
    fontSize: 13,
    lineHeight: 20,
    color: Tokens.text.primary,
    textAlignVertical: 'top',
  },
});
