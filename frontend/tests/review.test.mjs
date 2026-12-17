import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialReview, reviewAction, summary} from '../dist-review/review.js';

test('Only complete reviews with actual text may be accepted',()=>{
  const ready = {...initialReview('Ответ'),accurate:true,complete:true,safe:true};
  assert.equal(reviewAction(ready,'Ответ',false),'accepted');
  assert.equal(reviewAction(ready,'Другой ответ',false),'edited');
  assert.equal(reviewAction(ready,'Ответ',true),undefined);
  for (const field of ['accurate','complete','safe'])
    assert.equal(reviewAction({...ready,[field]:false},'Ответ',false),undefined);
  assert.equal(reviewAction({...ready,draft:'   '},'Ответ',false),undefined);
});

test('Reopening a decision removes its contribution from the counts',()=>{
  const items = ['accepted','edited','escalated'].map(decision=>({...initialReview('Пример'),decision}));
  assert.deepEqual(summary(items),{total:3,accepted:1,edited:1,escalated:1});
  items[0] = initialReview('Снова проверяю');
  assert.deepEqual(summary(items),{total:2,accepted:0,edited:1,escalated:1});
});
