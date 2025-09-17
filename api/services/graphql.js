const { ApolloServer } = require('apollo-server-express');
const { PubSub } = require('graphql-subscriptions');

// In-memory message storage (replace with database in production)
const messages = [];

// GraphQL Type Definitions
const typeDefs = `
  type Message {
    id: ID!
    user: String!
    content: String!
  }

  type Query {
    messages: [Message!]
  }
  type Mutation {
    postMessage(user: String!, content: String!): ID!
  }
  type Subscription {
    messages: [Message!]
  }
`;

// Subscriber management
const subscribers = [];
const onMessagesUpdate = (fn) => subscribers.push(fn);

// GraphQL Resolvers
const resolvers = {
  Query: {
    messages: () => messages,
  },
  Mutation: {
    postMessage: (parent, { user, content }) => {
      const id = messages.length;
      messages.push({
        id,
        user,
        content,
      });
      subscribers.forEach((fn) => fn());
      return id;
    },
  },
  Subscription: {
    messages: {
      subscribe: (parent, args, { pubsub }) => {
        const channel = Math.random().toString(36).slice(2, 15);
        onMessagesUpdate(() => pubsub.publish(channel, { messages }));
        setTimeout(() => pubsub.publish(channel, { messages }), 0);
        return pubsub.asyncIterator(channel);
      },
    },
  },
};

// Create PubSub instance
const pubsub = new PubSub();

// Function to create Apollo Server
const createApolloServer = () => {
  return new ApolloServer({
    typeDefs,
    resolvers,
    context: { pubsub }
  });
};

module.exports = {
  createApolloServer,
  messages
};