
export type TabParamList = {
  Home: undefined;
  Search: undefined;
  SavedWords: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Login: undefined;
  Register: undefined;
  WordDetail: {
    word: string;
  };
};
