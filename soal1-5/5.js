function duplicate(arr){
    const result = []
    let obj = {}

    for(let i = 0 ; i < arr.length;i++){
        if(obj[arr[i]] === undefined){
            obj[arr[i]] = 0
        }
        obj[arr[i]]++
    }
    for(key in obj){
        if(obj[key] > 1){
            delete obj[key]
        }
        else{
            result.push(key)
        }    
    }
    return result
    
    
}
console.log(duplicate([1,2,3,4,5,4,5]));
console.log(duplicate([1,2,3,1,2,4]));

