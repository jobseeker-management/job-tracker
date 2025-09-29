function unique(arr1, arr2) {
  let unique = [];

  for (let i = 0; i < arr1.length; i++) {
    let flag = false;
    // console.log(arr1[i], i);
    for (let j = 0; j < arr2.length; j++) {
      //   console.log(arr2[j], j);
      if (arr1[i] === arr2[j]) {
        flag = true;
        break;
      }
      // console.log(arr1[i], "===", arr2[j], arr1[i] === arr2[j]);
    }
    if (flag === false) {
      // console.log(i);
      unique.push(arr1[i]);
      return unique;
      //   break;
    }
  }
  return false;
}

console.log(unique([1, 2, 3, 5, 9, 12], [1, 2, 5, 10, 12]));
console.log(unique([1, 2, 3], [1, 2, 3]));
