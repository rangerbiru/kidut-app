import 'expo-router/entry';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import '@/services/background';
import { widgetTaskHandler } from '@/widget/task-handler';

registerWidgetTaskHandler(widgetTaskHandler);
