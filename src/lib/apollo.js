import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';

const isTunnelOrLan =
  typeof window !== 'undefined' &&
  /(\.ngrok-free\.app|\.ngrok\.io|^192\.168\.|^10\.|^172\.)/.test(window.location.hostname);

const graphqlUri =
  import.meta.env.VITE_GRAPHQL_URI ||
  (isTunnelOrLan ? '/graphql' : 'http://localhost:3000/graphql');

const httpLink = createHttpLink({
  uri: graphqlUri,
  credentials: 'include', // Send cookies with every request (JWT auth)
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});

export default client;
