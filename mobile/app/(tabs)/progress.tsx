import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Progress Screen (Placeholder)
 * TODO: Implement charts and PR list
 */
export default function ProgressScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={Typography.h1}>Progress</Text>
        <Text style={[Typography.body, { marginTop: Tokens.spacing.md }]}>
          Coming soon...
        </Text>
      </View>
    </SafeAreaView>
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
  },
});
