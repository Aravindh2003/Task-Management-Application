import { StatusLabelPipe } from './status-label.pipe';

describe('StatusLabelPipe', () => {
  let pipe: StatusLabelPipe;

  beforeEach(() => {
    pipe = new StatusLabelPipe();
  });

  it('should transform TODO to "To Do"', () => {
    expect(pipe.transform('TODO')).toBe('To Do');
  });

  it('should transform IN_PROGRESS to "In Progress"', () => {
    expect(pipe.transform('IN_PROGRESS')).toBe('In Progress');
  });

  it('should transform DONE to "Done"', () => {
    expect(pipe.transform('DONE')).toBe('Done');
  });

  it('should return original value for unknown status', () => {
    expect(pipe.transform('UNKNOWN')).toBe('UNKNOWN');
  });
});
