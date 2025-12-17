import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetToday } from '../store/slices/workoutSlice';
import { setLastActive } from '../store/slices/metaSlice';
import { getTodayYMD, getRecommendedWorkout } from '../utils';

export const useDailyRollover = () => {
  const dispatch = useAppDispatch();
  const lastActiveYMD = useAppSelector(state => state.meta.lastActiveYMD);
  
  useEffect(() => {
    const checkRollover = () => {
      const todayYMD = getTodayYMD();
      
      if (lastActiveYMD !== todayYMD) {
        console.log(`跨日检测：上次 ${lastActiveYMD}，今天 ${todayYMD}`);
        dispatch(resetToday({
          type: getRecommendedWorkout(todayYMD),
          date: todayYMD,
        }));
        dispatch(setLastActive(todayYMD));
      }
    };

    // 初次检测
    checkRollover();

    // 监听 App 状态变化
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        checkRollover();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [lastActiveYMD, dispatch]);
};

