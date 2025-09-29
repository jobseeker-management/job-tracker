function duplicate(int1, int2) {
  let duplicate = [];
  for (let i = 0; i < int1.length; i++) {
    // let flag = false
    for (let j = 0; j < int2.length; j++) {
      if (int1[i] === int2[j]) {
        for (let k = 0; k < duplicate.length; k++) {
        //   console.log(duplicate[k], "===", int1[i]);

          if (duplicate[k] === int1[i]) {
            break;
          }
        }
        duplicate.push(int1[i]);
      }
    }
  }
  const newDuplicete = new Set(duplicate)
  return [...new Set(newDuplicete)]
}
console.log(duplicate([1, 2, 3, 5, 9, 12], [1, 2, 5, 10, 12]));
console.log(duplicate([1, 1, 1, 5, 9, 12], [1, 1, 5, 10, 12]));
