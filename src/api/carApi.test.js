import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { carApi } from '../api/carApi';

describe('carApi', () => {
  let mock;

  beforeEach(() => {
    mock = new MockAdapter(axios);
  });

  afterEach(() => {
    mock.reset();
  });

});
